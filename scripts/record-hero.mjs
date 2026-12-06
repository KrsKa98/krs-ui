// Records docs/hero.webp (README) and docs/hero.mp4 (social posts) from the demo page.
// Needs: Google Chrome, ffmpeg, img2webp (libwebp), Node 22+, and the demo served at DEMO_URL.
//   python3 -m http.server 6500   (in the repo root)
//   node scripts/record-hero.mjs
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEMO_URL = process.env.DEMO_URL || "http://localhost:6500/demo/";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const W = 430, H = 820, DPR = 2, PORT = 9333;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const work = mkdtempSync(join(tmpdir(), "krs-rec-"));
const frames = join(work, "frames");
mkdirSync(frames);

const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(work, "profile")}`,
  "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", `--window-size=${W},${H}`, "about:blank",
], { stdio: "ignore" });

let ws, nextId = 0;
const pending = new Map(), handlers = new Map();
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expr => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find(t => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error("Chrome did not start");
}

// mouse helpers (CDP mouse events also produce pointer events)
let mouse = { x: 0, y: 0, down: false };
const mouseEvt = (type, x, y) => send("Input.dispatchMouseEvent", {
  type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : (mouse.down || type === "mousePressed" ? 1 : 0), clickCount: 1,
});
async function moveTo(x, y, ms) {
  const sx = mouse.x, sy = mouse.y, steps = Math.max(1, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const t = ease(i / steps);
    await mouseEvt("mouseMoved", sx + (x - sx) * t, sy + (y - sy) * t);
    await sleep(16);
  }
  mouse.x = x; mouse.y = y;
}
async function press() { mouse.down = true; await mouseEvt("mousePressed", mouse.x, mouse.y); }
async function release() { await mouseEvt("mouseReleased", mouse.x, mouse.y); mouse.down = false; }
const scrollPhoto = (to, ms) => evaluate(`new Promise(res => {
  const s = document.querySelector("[data-krs-scroll]"), from = s.scrollTop, t0 = performance.now();
  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
  (function f(now) { const p = Math.min(1, (now - t0) / ${ms}); s.scrollTop = from + (${to} - from) * ease(p); p < 1 ? requestAnimationFrame(f) : res(); })(t0);
})`);
const center = sel => evaluate(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; })()`);

try {
  ws = new WebSocket(await connect());
  await new Promise(r => ws.addEventListener("open", r, { once: true }));
  const shots = [];
  ws.addEventListener("message", ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id); pending.delete(msg.id);
      msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
    } else if (msg.method === "Page.screencastFrame") {
      const { data, metadata, sessionId } = msg.params;
      const file = join(frames, `f${String(shots.length).padStart(5, "0")}.jpg`);
      writeFileSync(file, Buffer.from(data, "base64"));
      shots.push({ file, t: metadata.timestamp });
      send("Page.screencastFrameAck", { sessionId });
    }
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
  await send("Page.navigate", { url: DEMO_URL });
  await sleep(1500);

  // Recording set-up: dark theme, phone centred, page chrome hidden, a soft touch dot that follows the pointer.
  await evaluate(`(async () => {
    document.documentElement.dataset.theme = "dark";
    const st = document.createElement("style");
    st.textContent = ".krs-navbar,.note,.hero{display:none!important} .stage{padding:0!important;min-height:${H}px} body{overflow:hidden}" +
      ".touch{position:fixed;z-index:9999;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;" +
      "background:rgba(255,255,255,.28);box-shadow:0 0 0 1.5px rgba(255,255,255,.7),0 4px 16px rgba(0,0,0,.3);opacity:0;scale:.6;transition:opacity .15s,scale .2s}" +
      ".touch.on{opacity:1;scale:1}" +
      /* keep the sheet inside the phone screen for the recording */
      ".krs-sheet{inset:auto 0 0 0!important;max-width:none!important;width:auto!important}";
    document.head.append(st);
    const dot = document.createElement("div"); dot.className = "touch"; document.body.append(dot);
    const at = e => { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; };
    addEventListener("pointerdown", e => { at(e); dot.classList.add("on"); }, true);
    addEventListener("pointermove", at, true);
    addEventListener("pointerup", () => dot.classList.remove("on"), true);
    document.querySelector(".phone").scrollIntoView({ block: "center" });
    await new Promise(r => setTimeout(r, 600));
    const scr = document.querySelector(".screen").getBoundingClientRect();
    const sh = document.getElementById("share");
    sh.style.setProperty("left", scr.left + 8 + "px", "important");
    sh.style.setProperty("right", innerWidth - scr.right + 8 + "px", "important");
    sh.style.setProperty("bottom", innerHeight - scr.bottom + 8 + "px", "important");
  })()`);

  const [tx, ty] = await center(".krs-tab");
  // on-screen width (the demo phone screen is scaled down)
  const tabW = await evaluate(`document.querySelector(".krs-tab").getBoundingClientRect().width`);
  mouse = { x: tx, y: ty + 40, down: false };

  await send("Page.startScreencast", { format: "jpeg", quality: 88, everyNthFrame: 1 });
  await sleep(900);

  // 1. scroll the photos under the glass bars
  await scrollPhoto(560, 2400);
  await sleep(300);

  // 2. press the selected tab (it lifts into a lens), drag it across the bar, then settle on the second tab
  await moveTo(tx, ty, 250);
  await press();
  await sleep(300);
  await moveTo(tx + tabW * 2, ty, 900);
  await sleep(350);
  await moveTo(tx + tabW, ty, 700);
  await sleep(150);
  await release();
  await moveTo(tx + tabW, ty + 60, 200);
  await sleep(700);

  // 3. scroll back a little, then tap the first tab: the lens flies over and sinks back
  await scrollPhoto(260, 1300);
  await sleep(150);
  await moveTo(tx, ty, 300);
  await press();
  await sleep(70);
  await release();
  await moveTo(tx, ty + 60, 200);
  await sleep(700);

  // 4. open the sheet, then drag it down by its grabber
  await evaluate(`document.getElementById("share")._krs.open()`);
  await sleep(1300);
  const [gx, gy] = await center(".krs-sheet__grabber");
  await moveTo(gx, gy, 250);
  await press();
  await sleep(120);
  await moveTo(gx, gy + 260, 420);
  await release();
  await sleep(1100);

  await send("Page.stopScreencast");
  await sleep(300);

  // Build a variable-frame-rate concat list from the real frame timestamps.
  const list = shots.map((s, i) => {
    const next = shots[i + 1]?.t ?? s.t + 0.5;
    return `file '${s.file}'\nduration ${Math.max(0.001, next - s.t).toFixed(4)}`;
  }).join("\n") + `\nfile '${shots.at(-1).file}'\n`;
  const listFile = join(work, "list.txt");
  writeFileSync(listFile, list);
  mkdirSync(join(ROOT, "docs"), { recursive: true });

  // crop to the phone plus a little of the glow around it
  const box = await evaluate(`(() => { const r = document.querySelector(".phone").getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()`);
  const pad = 16, cx = Math.max(0, box[0] - pad), cy = Math.max(0, box[1] - pad);
  const cw = Math.min(W - cx, box[2] + pad * 2), ch = Math.min(H - cy, box[3] + pad * 2);
  const crop = `crop=iw*${cw / W}:ih*${ch / H}:iw*${cx / W}:ih*${cy / H}`;

  const mp4 = join(ROOT, "docs", "hero.mp4"), webp = join(ROOT, "docs", "hero.webp");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listFile,
    "-vf", `fps=60,${crop},scale=640:-2:flags=lanczos`, "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4]);
  const still = join(work, "still");
  mkdirSync(still);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp4, "-vf", "fps=25,scale=380:-2:flags=lanczos", join(still, "s%04d.png")]);
  const pngs = readdirSync(still).filter(f => f.endsWith(".png")).sort().map(f => join(still, f));
  execFileSync("img2webp", ["-loop", "0", "-d", "40", "-lossy", "-q", "88", "-m", "6", "-sharp_yuv", ...pngs, "-o", webp]);
  console.log(JSON.stringify({ frames: shots.length, seconds: +(shots.at(-1).t - shots[0].t).toFixed(1), mp4, webp }));
} finally {
  try { ws?.close(); } catch {}
  chrome.kill();
  await sleep(300);
  rmSync(work, { recursive: true, force: true });
}
