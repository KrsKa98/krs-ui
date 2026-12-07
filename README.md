<h1 align="center">Krs UI</h1>

<p align="center"><b>Real Liquid Glass for the web.</b><br>Not another blur.</p>

<p align="center"><a href="https://krska98.github.io/krs-ui/"><b>Live demo</b></a> · <a href="README.zh-CN.md">中文</a></p>

<p align="center">
  <img src="docs/hero.webp" alt="Krs UI: photos scrolling under a glass tab bar whose edges bend them, the selection lifted into a glass lens and dragged across tabs, a glass sheet dragged closed" width="380">
</p>

Most "Liquid Glass" on the web is a white box with `backdrop-filter: blur(20px)`. That is frosted glass, the look iOS shipped in 2013.

iOS 26 glass is different. It is **clear**, and its **edges bend the light** behind them like a real slab of glass. Krs UI does that in the browser, and builds the whole iOS 26 interface on top of it: bars, sheets, controls and widgets, light and dark, with springy motion.

One CSS file. One small JS file. Zero dependencies.

```bash
npm i krs-ui
```

## At a glance

| | Typical "glassmorphism" CSS | **Krs UI** |
|---|---|---|
| Edges bend the light behind them | ❌ | ✅ Real SVG refraction |
| Clear in the middle, not milky | ❌ `blur(20px)` + white | ✅ 3px blur, 20% tint |
| A complete iOS 26 interface | ❌ One card or button | ✅ 12 components, one spec |
| Tab bar lens that stretches and springs like iOS, drag-to-dismiss sheets | ❌ | ✅ |
| Light and dark with iOS system colors | Partly | ✅ |
| Safari, Firefox and low-end phones | Breaks or looks muddy | ✅ Automatic fallbacks |
| Reduced motion, keyboard, screen readers | Rarely | ✅ |
| Teaches your AI agent the style | ❌ | ✅ Claude Code skill included |
| Size | | **~12 KB gzipped**, zero dependencies |

## Why Krs UI

- **It actually refracts.** In Chromium browsers every glass element gets its own lens, an SVG displacement map that bends only the rim and keeps the middle clear. The map is built once per element size, never per frame.
- **Clear, not frosted.** Light blur, a thin tint, inner highlights for thickness, and a specular rim that is bright top-left and fades bottom-right.
- **The full system, not one effect.** Navbar, iOS nav bar with large title, tab bar with a draggable glass lens, segmented control, the new wide switch, inset grouped lists, widgets, glass app icons and bottom sheets. Spacing, type, radius and color all follow one spec.
- **Honest everywhere else.** Safari and Firefox get clean clear glass. Devices reporting under 4 GB RAM or under 4 cores skip refraction. In Chromium, the system "Reduce transparency" setting makes glass solid.
- **Feels right.** The tab bar lens was matched frame by frame against iOS: it swells taller than the bar, stretches with its speed, overshoots and settles, all on real spring physics. Plus press states, drag-to-dismiss sheets, and `prefers-reduced-motion` respected.
- **Accessible.** ARIA tabs with roving focus and arrow keys, tabs that also work by plain click (screen readers, voice control), native `<dialog>` sheets, real checkbox switches, and secondary text tuned to pass WCAG AA.
- **Ships with an AI skill.** Drop it into Claude Code and your agent builds pages in this style instead of guessing (see [AI skill](#ai-skill)).

## Quick start

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/krs-ui@0.1/src/krs.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/krs-ui@0.1/src/krs.js"></script>

<body class="krs-root">
  <!-- glass needs something behind it: a photo, a video, a map, colorful content -->
  <header style="background: url(photo.jpg) center/cover; min-height: 60vh">
    <nav class="krs-navbar krs-glass">
      <a class="krs-navbar__brand" href="/">Brand</a>
      <div class="krs-navbar__end">
        <a class="krs-btn krs-btn--primary krs-btn--sm" href="#">Get started</a>
      </div>
    </nav>
  </header>
</body>
```

With a bundler:

```js
import "krs-ui/css";
import { init } from "krs-ui";
```

Loaded in a page, the script sets up everything on load. If you render markup later (React, Vue, Svelte), call `init(container)` once it is in the DOM. `init` returns a cleanup function.

```jsx
import { useEffect, useRef, useState } from "react";
import { init } from "krs-ui";

export function TabBar() {
  const ref = useRef(null);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    const el = ref.current;
    const destroy = init(el);
    const onChange = e => setTab(e.detail.index);
    el.addEventListener("krs-change", onChange);
    return () => { el.removeEventListener("krs-change", onChange); destroy(); };
  }, []);

  return (
    <div ref={ref} className="krs-tabbar-wrap">
      <div className="krs-tabbar krs-glass" aria-label="Main">
        <button type="button" className="krs-tab" aria-selected="true">Library</button>
        <button type="button" className="krs-tab">Albums</button>
      </div>
    </div>
  );
}
```

Set `aria-selected` only in the first render and let the library own it afterwards; read the selection from `krs-change`.

## Components

| Component | Markup | Notes |
|---|---|---|
| Glass material | `.krs-glass` | Put it over photos or colorful content. Glass over nothing is just grey. |
| Navbar | `.krs-navbar` | Floating capsule for websites. |
| App bar | `.krs-appbar` + `.krs-large-title` | Put `.krs-large-title` right after the bar, in the same parent. The inline title fades in as the large title scrolls away. If the page scrolls inside a box, add `data-krs-scroll` to that box. |
| Tab bar | `.krs-tabbar-wrap` > `div.krs-tabbar` > `button.krs-tab` | Pressed, the selection swells into a clear glass lens, springs to the tapped tab and can be dragged across tabs, then sinks back into a grey capsule. |
| Buttons | `.krs-btn`, `.krs-btn--primary`, `.krs-icon-btn` | Capsules. Add `.krs-glass` for the glass version. |
| Segmented control | `.krs-segmented` > `button.krs-segment` | Sliding thumb. |
| Switch | `<input type="checkbox" class="krs-switch" role="switch">` | The iOS 26 wide switch. The knob stretches while pressed. |
| Grouped list | `.krs-list` > `li.krs-row` | Settings style, with `.krs-row__icon` and `.krs-row__value`. For a tappable row use `<li><a class="krs-row krs-row--link" href="…">`. |
| Widget | `.krs-widget` | Tinted title, rounded numbers, a bold line and a quiet line. `.krs-ring` for progress. |
| App icon | `.krs-app-icon.krs-glass` | Clear glass, a glow of its own color, a full-color object inside. |
| Sheet | `<dialog class="krs-sheet">` | Bottom sheet on phones, centered card on desktop. Open with `data-krs-open="id"`, close with `data-krs-close`, Esc, a tap outside, or by dragging the grabber down. |
| On media | `.krs-on-media` | Wrap content that sits on photos: white labels, clearer glass. |

Tab bars and segmented controls fire `krs-change` with `detail.index`. Every component also has a JS function (`tabbar`, `segmented`, `sheet`, `appbar`, `lens`) that returns a handle with `destroy()`. Full markup for each one is in [`demo/index.html`](demo/index.html) and in the [AI skill](skill/krs-ui/SKILL.md).

## Theming

Everything is a CSS variable. Some useful ones:

```css
:root {
  --krs-tint: var(--krs-blue);    /* selected tab, focus ring */
  --krs-glass-blur: 3px;          /* keep it low: Liquid Glass is clear */
  --krs-glass-lens: 1.4;          /* refraction strength, 0 turns it off */
  --krs-glass-tone: 1.1;          /* brightens what is behind the glass */
  --krs-spring: cubic-bezier(.3, 1.3, .4, 1);
}
```

Dark mode follows the system and switches to the iOS dark system colors. Force a theme with `<html data-theme="dark">` or `"light"`. Turn refraction off or on everywhere with `<html data-krs-lens="off">` or `"on"`.

Set the lens options before the page loads. Glass that is already set up picks up a new `--krs-glass-lens` value only when its size changes or when you call `lens(el).rebuild()`.

## Browser support

| | Clear glass | Edge refraction |
|---|---|---|
| Chrome, Edge, Opera, Samsung Internet (desktop and Android) | ✅ | ✅ |
| Safari (macOS, iOS) and every iOS browser | ✅ | Falls back to clear glass |
| Firefox | ✅ | Falls back to clear glass |
| No `backdrop-filter` | Denser, readable fallback | |

Refraction needs a secure context (HTTPS or localhost). Chrome on iOS uses WebKit, so it gets clear glass.

## AI skill

Krs UI ships a skill for Claude Code. It teaches the agent the components and the rules that keep a page in the iOS 26 style: restraint, glass only on floating layers, something colorful behind every piece of glass.

```bash
mkdir -p ~/.claude/skills && cp -r node_modules/krs-ui/skill/krs-ui ~/.claude/skills/
```

Then ask for "an iOS-style landing page" or "a Liquid Glass dashboard" and it uses Krs UI.

## Run the demo

```bash
npx serve .
```

Open `/demo/`. Scroll the photos, drag the tab bar, watch the edges. Or skip this and open the [live demo](https://krska98.github.io/krs-ui/) (Chrome or Edge shows the refraction).

## Try it on any website

[**Krs Glass**](https://github.com/KrsKa98/krs-glass) is a Chrome extension built on Krs UI. It turns the bars, menus and buttons of any website, from YouTube to Reddit, into Liquid Glass with the same refraction.

## Credits

Photos in `demo/photos/` are from [Pexels](https://www.pexels.com) under the [Pexels License](https://www.pexels.com/license/). They are not covered by the MIT license and are not part of the npm package. Pexels photo IDs: 16844681, 41339830, 31854533, 33954058, 22940236, 33562216, 10081951, 34882731.

Krs UI is an independent project. It is not affiliated with, sponsored by or endorsed by Apple Inc. Apple is a trademark of Apple Inc., and Liquid Glass is Apple's name for its iOS 26 design material. IOS is a trademark or registered trademark of Cisco in the U.S. and other countries and is used under license.

## License

MIT © KrsKa
