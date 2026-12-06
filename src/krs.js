/*!
 * Krs UI — Real Liquid Glass for the web
 * MIT License
 *
 * Tiny behaviour layer. Everything visual lives in krs.css.
 *   import { init } from "krs-ui";  const destroy = init(container);
 * Loading this file in a browser also runs init() on the whole page.
 */

const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
export const reduceMotion = () => isBrowser && matchMedia("(prefers-reduced-motion: reduce)").matches;

const KEYS = (i, n) => ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 });

/* A row of tabs/segments with a sliding indicator, roving focus and arrow keys.
 * Shared by the tab bar and the segmented control. */
function slidingList(el, { item, indicator, x, w, detailKey, drag }) {
  const items = () => [...el.querySelectorAll(item)];
  if (!items().length) return null;
  const ac = new AbortController(), on = { signal: ac.signal };

  let ind = el.querySelector("." + indicator);
  if (!ind) { ind = document.createElement("span"); ind.className = indicator; el.prepend(ind); }
  ind.setAttribute("aria-hidden", "true");
  if (!el.hasAttribute("role")) el.setAttribute("role", "tablist");

  const current = () => items().find(t => t.getAttribute("aria-selected") === "true") || items()[0];
  const place = (t, instant) => {
    if (!t) return;
    if (instant) ind.style.transition = "none";
    el.style.setProperty(x, t.offsetLeft + "px");
    el.style.setProperty(w, t.offsetWidth + "px");
    if (instant) { ind.offsetWidth; ind.style.transition = ""; }
  };
  const mark = t => items().forEach(s => {
    const sel = s === t;
    s.setAttribute("role", "tab");
    s.setAttribute("aria-selected", sel);
    s.tabIndex = sel ? 0 : -1;
    if (s.tagName === "BUTTON" && !s.hasAttribute("type")) s.type = "button";
    if (!s.dataset.label) s.dataset.label = s.textContent.trim(); // lets CSS reserve the bold width
  });
  const select = (t, { focus = false, silent = false } = {}) => {
    if (!t) return;
    mark(t);
    place(t);
    if (focus) t.focus();
    if (!silent) el.dispatchEvent(new CustomEvent("krs-change", { detail: { index: items().indexOf(t), [detailKey]: t }, bubbles: true }));
  };

  // Clicks: mouse, touch, keyboard Enter/Space, screen readers, voice control, el.click()
  let pointerHandledAt = 0;
  el.addEventListener("click", e => {
    if (performance.now() - pointerHandledAt < 500) return; // already handled on pointerup
    const t = e.target.closest(item);
    if (t && el.contains(t)) select(t, { silent: t === current() });
  }, on);

  // Press feedback, plus (tab bar) dragging the bubble across tabs
  let d = null;
  const finish = commit => {
    if (!d) return;
    const { target, prev } = d;
    d = null;
    el.classList.remove("is-pressing", "is-dragging");
    pointerHandledAt = performance.now();
    if (commit) select(target, { silent: target === prev });
    else select(prev, { silent: true });
  };
  el.addEventListener("pointerdown", e => {
    const t = e.target.closest(item);
    if (!t || e.button > 0) return;
    d = { id: e.pointerId, startX: e.clientX, target: t, prev: current(), moved: false, offset: 0 };
    try { el.setPointerCapture(e.pointerId); } catch {}
    el.classList.add("is-pressing");
  }, on);
  el.addEventListener("pointermove", e => {
    if (!d || e.pointerId !== d.id) return;
    if (e.buttons === 0) return finish(false); // released somewhere we never heard about
    if (!drag) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.classList.add("is-dragging");
      const cur = d.prev;
      d.offset = d.startX - el.getBoundingClientRect().left - cur.offsetLeft - cur.offsetWidth / 2;
    }
    if (!d.moved) return;
    const r = el.getBoundingClientRect(), bw = ind.offsetWidth, list = items();
    const pad = list[0].offsetLeft;
    const pos = Math.min(Math.max(e.clientX - r.left - d.offset - bw / 2, pad), r.width - pad - bw);
    el.style.setProperty(x, pos + "px");
    const centre = pos + bw / 2;
    const hit = list.find(t => centre >= t.offsetLeft && centre < t.offsetLeft + t.offsetWidth);
    if (hit && hit !== d.target) {
      d.target = hit;
      list.forEach(t => t.setAttribute("aria-selected", t === hit));
      el.style.setProperty(w, hit.offsetWidth + "px");
    }
  }, on);
  el.addEventListener("pointerup", e => {
    if (!d || e.pointerId !== d.id) return;
    // a release outside the bar after a plain press cancels, like a native button
    const r = el.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    finish(d.moved || inside);
  }, on);
  el.addEventListener("pointercancel", () => finish(false), on);
  el.addEventListener("lostpointercapture", () => finish(false), on);

  el.addEventListener("keydown", e => {
    const list = items(), i = list.indexOf(current());
    const next = KEYS(i, list.length)[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(list[(next + list.length) % list.length], { focus: true });
  }, on);

  const ro = new ResizeObserver(() => place(current(), true));
  ro.observe(el);
  mark(current());
  place(current(), true);

  return {
    select: i => { const t = items()[i]; if (t) select(t); },
    get index() { return items().indexOf(current()); },
    destroy: () => { ac.abort(); ro.disconnect(); },
  };
}

/* ───────────── Tab bar ─────────────
 * <div class="krs-tabbar krs-glass" aria-label="…"> with .krs-tab buttons.
 */
export function tabbar(el) {
  if (el._krs) return el._krs;
  const h = slidingList(el, { item: ".krs-tab", indicator: "krs-tabbar__bubble", x: "--krs-tab-x", w: "--krs-tab-w", detailKey: "tab", drag: true });
  if (!h) return;
  const destroy = h.destroy;
  h.destroy = () => { destroy(); delete el._krs; };
  return (el._krs = h);
}

/* ───────────── Segmented control ───────────── */
export function segmented(el) {
  if (el._krs) return el._krs;
  const h = slidingList(el, { item: ".krs-segment", indicator: "krs-segmented__thumb", x: "--krs-seg-x", w: "--krs-seg-w", detailKey: "segment", drag: false });
  if (!h) return;
  const destroy = h.destroy;
  h.destroy = () => { destroy(); delete el._krs; };
  return (el._krs = h);
}

/* ───────────── App bar ─────────────
 * Shows the inline title once the sibling .krs-large-title scrolls under the bar.
 * Scrolls with the window, or with the nearest [data-krs-scroll] ancestor.
 */
export function appbar(el) {
  if (el._krs) return el._krs;
  const large = el.parentElement?.querySelector(".krs-large-title");
  if (!large) return;
  const scroller = el.closest("[data-krs-scroll]") || null;
  let io, height = -1;
  const watch = () => {
    const hgt = el.offsetHeight;
    if (hgt === height) return;
    height = hgt;
    io?.disconnect();
    io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("is-scrolled", !entry.isIntersecting);
    }, { root: scroller, rootMargin: `-${hgt}px 0px 0px 0px`, threshold: 0 });
    io.observe(large);
  };
  const ro = new ResizeObserver(watch);
  ro.observe(el);
  watch();
  const destroy = () => { io?.disconnect(); ro.disconnect(); delete el._krs; };
  return (el._krs = { destroy, disconnect: destroy });
}

/* ───────────── Sheet ─────────────
 * <dialog class="krs-sheet" id="x"> opened by any [data-krs-open="x"],
 * closed by [data-krs-close], Esc, a tap outside, the grabber, or dragging it down.
 */
export function sheet(dialog) {
  if (dialog._krs) return dialog._krs;
  const ac = new AbortController(), on = { signal: ac.signal };
  const grabber = dialog.querySelector(".krs-sheet__grabber");
  let start = null, lastDragAt = 0, pressedOutside = false;

  const reset = () => {
    start = null;
    dialog.classList.remove("is-dragging");
    dialog.style.setProperty("--krs-drag", "0px");
  };
  const open = () => {
    reset();
    if (dialog.open) return;
    dialog.showModal();
    // showModal focuses the first focusable element, which would be the grabber: move on to a real control
    if (grabber && document.activeElement === grabber) {
      const next = [...dialog.querySelectorAll("[autofocus], button, [href], input, select, textarea, [tabindex]")]
        .find(n => n !== grabber && !n.disabled && n.tabIndex >= 0);
      if (next) next.focus();
      else { dialog.tabIndex = -1; dialog.focus(); }
    }
  };
  const close = () => { start = null; dialog.classList.remove("is-dragging"); if (dialog.open) dialog.close(); };

  const outside = e => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  // only a press AND release on the backdrop closes it (not a text selection that ends outside)
  dialog.addEventListener("pointerdown", e => { pressedOutside = e.target === dialog && outside(e); }, on);
  dialog.addEventListener("click", e => {
    if (e.target.closest("[data-krs-close]")) return close();
    if (e.target.closest(".krs-sheet__grabber")) {
      if (performance.now() - lastDragAt > 300) close();
      return;
    }
    if (e.target === dialog && pressedOutside && outside(e)) close();
    pressedOutside = false;
  }, on);
  dialog.addEventListener("close", () => setTimeout(reset, 600), on);

  if (grabber) {
    grabber.tabIndex = -1; // keep focus on real controls; Esc and the close button cover keyboards
    if (!grabber.hasAttribute("type")) grabber.type = "button";
    grabber.addEventListener("pointerdown", e => {
      start = { id: e.pointerId, y: e.clientY, t: performance.now() };
      try { grabber.setPointerCapture(e.pointerId); } catch {}
      dialog.classList.add("is-dragging");
    }, on);
    grabber.addEventListener("pointermove", e => {
      if (!start || e.pointerId !== start.id) return;
      if (e.buttons === 0) return reset();
      const dy = e.clientY - start.y;
      dialog.style.setProperty("--krs-drag", (dy > 0 ? dy : dy * .15) + "px"); // rubber-band upwards
    }, on);
    grabber.addEventListener("pointerup", e => {
      if (!start || e.pointerId !== start.id) return;
      const dy = e.clientY - start.y, v = dy / Math.max(1, performance.now() - start.t);
      if (Math.abs(dy) > 4) lastDragAt = performance.now();
      if (dy > 110 || (dy > 20 && v > .6)) close();
      else reset();
    }, on);
    grabber.addEventListener("pointercancel", reset, on);
    grabber.addEventListener("lostpointercapture", () => { if (start) reset(); }, on);
  }
  const destroy = () => { ac.abort(); delete dialog._krs; };
  return (dialog._krs = { open, close, destroy });
}

if (isBrowser) {
  document.addEventListener("click", e => {
    const trigger = e.target.closest?.("[data-krs-open]");
    if (!trigger) return;
    const dialog = document.getElementById(trigger.dataset.krsOpen);
    if (dialog?.tagName === "DIALOG") sheet(dialog).open();
  });
}

/* ───────────── Lens (edge refraction) ─────────────
 * Chromium can run an SVG filter as a backdrop-filter. For each glass
 * element we draw a displacement map sized to it: neutral grey in the
 * middle, a gradient ramp around the rim, so only the edges bend what
 * is behind them, like the thick edge of a glass slab.
 * Other browsers keep the plain clear glass from krs.css.
 * The map is rebuilt only when the element changes size, never per frame.
 */
const lensSupported = () =>
  isBrowser && !!navigator.userAgentData?.brands?.some(b => b.brand === "Chromium");

/* Devices reporting < 4 GB RAM or < 4 cores, and "Reduce transparency",
 * keep the plain clear glass. Force either way with <html data-krs-lens="on|off">. */
const lensWanted = () => {
  const pref = document.documentElement.dataset.krsLens;
  if (pref === "off") return false;
  if (pref === "on") return true;
  if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return false;
  const mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency;
  return !((mem && mem < 4) || (cores && cores < 4));
};

let lensDefs, lensCount = 0;
function lensMap(w, h, r, e) {
  const blur = (e / 2.4).toFixed(2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<defs><linearGradient id="x"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>` +
    `<linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>` +
    `<filter id="b"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>` +
    `<rect width="${w}" height="${h}" fill="#000"/>` +
    `<rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>` +
    `<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:screen"/>` +
    `<rect x="${e}" y="${e}" width="${w - 2 * e}" height="${h - 2 * e}" rx="${Math.max(r - e, 0)}" fill="rgb(128,0,128)" filter="url(#b)"/></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// border-radius may be "23%", "50%" or "28px"
const radius = (v, w, h) => {
  const n = parseFloat(v) || 0;
  return v.trim().endsWith("%") ? n / 100 * Math.min(w, h) : n;
};

export function lens(el) {
  if (el._krsLens) return el._krsLens;
  if (!lensSupported() || !lensWanted()) return;
  const ns = "http://www.w3.org/2000/svg";
  if (!lensDefs?.isConnected) {
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    lensDefs = document.createElementNS(ns, "defs");
    svg.append(lensDefs);
    document.body.append(svg);
  }
  const id = "krs-lens-" + ++lensCount;
  const filter = document.createElementNS(ns, "filter");
  filter.id = id;
  filter.setAttribute("filterUnits", "userSpaceOnUse");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.innerHTML = `<feImage result="map" preserveAspectRatio="none"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="B"/>`;
  lensDefs.append(filter);
  const [img, disp] = filter.children;

  let last = "";
  const build = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h) return;
    const cs = getComputedStyle(el);
    const strength = parseFloat(cs.getPropertyValue("--krs-glass-lens")) || 0;
    const r = Math.min(radius(cs.borderTopLeftRadius, w, h), w / 2, h / 2);
    const e = Math.max(6, Math.min(22, Math.min(w, h) * .24));
    const key = [w, h, r, e, strength].join();
    if (key === last) return;
    last = key;
    if (!strength) { el.classList.remove("krs-has-lens"); return; }
    for (const n of [filter, img]) { n.setAttribute("x", 0); n.setAttribute("y", 0); n.setAttribute("width", w); n.setAttribute("height", h); }
    img.setAttribute("href", lensMap(w, h, r, e));
    disp.setAttribute("scale", (-e * 1.5 * strength).toFixed(1));
    el.style.setProperty("--krs-lens", `url(#${id})`);
    el.classList.add("krs-has-lens");
  };
  const ro = new ResizeObserver(build);
  ro.observe(el);
  build();
  return (el._krsLens = {
    rebuild: () => { last = ""; build(); },
    destroy: () => {
      ro.disconnect();
      filter.remove();
      el.classList.remove("krs-has-lens");
      el.style.removeProperty("--krs-lens");
      delete el._krsLens;
    },
  });
}

/* ───────────── Init ─────────────
 * Wires up every component inside `root` (and `root` itself).
 * Returns a function that tears down what this call set up — handy in
 * React (`useEffect(() => init(ref.current), [])`) and other SPAs.
 */
const PARTS = [
  [".krs-glass", lens, "_krsLens"],
  [".krs-tabbar", tabbar, "_krs"],
  [".krs-appbar", appbar, "_krs"],
  [".krs-segmented", segmented, "_krs"],
  ["dialog.krs-sheet", sheet, "_krs"],
];
export function init(root = document) {
  if (!isBrowser || !root) return () => {};
  const made = [];
  for (const [sel, fn, key] of PARTS) {
    const els = [...root.querySelectorAll(sel)];
    if (root.matches?.(sel)) els.unshift(root);
    for (const el of els) {
      if (el[key]) continue; // already set up by someone else: leave it alone
      try {
        const h = fn(el);
        if (h?.destroy) made.push(h);
      } catch (err) {
        console.error("[krs-ui]", sel, err); // one broken component must not stop the rest
      }
    }
  }
  return () => made.forEach(h => h.destroy());
}

if (isBrowser) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init());
  else init();
}
