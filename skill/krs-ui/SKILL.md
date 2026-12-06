---
name: krs-ui
description: Build web UI in the iOS 26 Liquid Glass style with the Krs UI library (krs-ui) - real edge refraction, clear glass, Apple spacing, type and motion. Use whenever the user asks for an Apple-like, iOS-style, iOS 26, Liquid Glass or glassmorphism web page, landing page, dashboard, web app or component, or when the project already uses krs-ui.
---

# Krs UI: iOS 26 Liquid Glass for the web

Krs UI is one CSS file and a small JS file. Use its classes instead of writing your own glass. Hand-rolled "glassmorphism" (a white box with a big blur) is the frosted look of iOS 7 to iOS 18, not Liquid Glass.

## Setup

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/krs-ui@0.1/src/krs.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/krs-ui@0.1/src/krs.js"></script>
<body class="krs-root">
```

With a bundler: `npm i krs-ui`, then `import "krs-ui/css"` and `import { init } from "krs-ui"`.
In React, Vue or Svelte, call `init(containerElement)` after the markup mounts and call the function it returns on unmount (React: `useEffect(() => init(ref.current), [])`). Calling it again is safe. Listen for `krs-change` with `addEventListener`, and set `aria-selected` only on first render.

Dark mode follows the system. Force it with `<html data-theme="dark">` or `"light"`.

## The rules that make it look like Apple

1. **Restraint.** The skeleton is black, white and grey: `#f5f5f7` page with white cards in light mode, black page with `#1c1c1e` cards in dark mode. Color lives in one or two places only: photos, an icon, one glow, a big number.
2. **Glass only on floating layers**: nav bar, tab bar, toolbar buttons, search field, sheets, controls sitting on photos, widgets on a wallpaper. Content cards are solid white or `#1c1c1e`, never glass.
3. **Glass needs something behind it.** Put glass over photos, video, maps or colorful content. Glass over a flat background looks like a grey slab. If there is nothing behind it, do not use glass there.
4. **On photos, wrap the area in `.krs-on-media`.** Labels turn white and the glass gets clearer, with enough contrast.
5. **Type:** system font (already set by `.krs-root`), 17px body, titles at weight 600 with `-0.012em` tracking. Never 700+ with tight negative tracking. A two-tone headline works well: `Title. <span class="krs-dim">Second part in grey.</span>`
6. **Colors:** only iOS system colors, available as variables: `--krs-blue --krs-green --krs-orange --krs-red --krs-indigo --krs-purple --krs-pink --krs-mint --krs-brown`.
7. **Shape:** cards 24 to 34px radius, sheets 36px, controls are capsules. No borders and no drop shadows on content cards.
8. **Primary button** is a black capsule in light mode and white in dark: `.krs-btn.krs-btn--primary`.
9. **One focus per screen.** Lots of whitespace, at most three text levels. If it feels busy, remove things.
10. **Icons:** SF Symbols-like glyphs: filled shapes, or bold strokes (2.4px or more at 24px) for simple marks like chevrons, plus and search. No thin outline icon sets.

## Components

```html
<!-- Floating site navbar -->
<nav class="krs-navbar krs-glass">
  <a class="krs-navbar__brand" href="/">Brand</a>
  <div class="krs-navbar__links"><a href="#" aria-current="page">Home</a><a href="#">Docs</a></div>
  <div class="krs-navbar__end"><a class="krs-btn krs-btn--primary krs-btn--sm" href="#">Get started</a></div>
</nav>

<!-- App screen: scroll container, nav bar, large title -->
<div data-krs-scroll style="height:100dvh;overflow:auto">
  <div class="krs-appbar">
    <div class="krs-appbar__start"><button class="krs-icon-btn krs-glass" aria-label="Back">…</button></div>
    <div class="krs-appbar__title">Library</div>
    <div class="krs-appbar__end"><button class="krs-icon-btn krs-glass" aria-label="Add">…</button></div>
  </div>
  <h1 class="krs-large-title">Library</h1>
  <!-- content -->
  <div class="krs-tabbar-wrap">
    <div class="krs-tabbar krs-glass" aria-label="Main">
      <button class="krs-tab" aria-selected="true"><svg>…</svg>Library</button>
      <button class="krs-tab"><svg>…</svg>Albums</button>
    </div>
    <button class="krs-icon-btn krs-glass" aria-label="Search">…</button>
  </div>
</div>

<!-- Segmented control (add krs-glass when it sits on a photo) -->
<div class="krs-segmented"><button class="krs-segment" aria-selected="true">Day</button><button class="krs-segment">Week</button></div>

<!-- Switch -->
<input type="checkbox" class="krs-switch" role="switch" aria-label="Wi-Fi">

<!-- Inset grouped list, like Settings -->
<p class="krs-list-header">Network</p>
<ul class="krs-list krs-list--icons">
  <li class="krs-row"><span class="krs-row__icon" style="--c:var(--krs-blue)"><svg>…</svg></span><span class="krs-row__title">Wi-Fi</span><input type="checkbox" class="krs-switch" role="switch" aria-label="Wi-Fi"></li>
  <li><a class="krs-row krs-row--link" href="/notifications"><span class="krs-row__title">Notifications</span><span class="krs-row__value">Badges</span></a></li>
</ul>

<!-- Widget -->
<div class="krs-widget" style="--c:var(--krs-orange)">
  <div class="krs-widget__head">Steps</div>
  <div class="krs-widget__value">8,412</div>
  <div class="krs-widget__foot"><b>Up 12%</b>vs. last week</div>
</div>

<!-- Widget with a progress ring (--p is 0 to 1) -->
<div class="krs-widget" style="--c:var(--krs-red)">
  <div class="krs-widget__head">Move</div>
  <svg class="krs-ring" viewBox="0 0 36 36" style="--p:.72"><circle cx="18" cy="18" r="15.9" pathLength="100"/><circle cx="18" cy="18" r="15.9" pathLength="100"/></svg>
  <div class="krs-widget__foot"><b>432 / 600 kcal</b>72% of goal</div>
</div>

<!-- Glass app icon (put it on a colorful background) -->
<span class="krs-app-icon krs-glass" style="--c:var(--krs-pink)"><img src="icon-3d.png" alt=""></span>

<!-- Sheet: any [data-krs-open="id"] opens it -->
<button class="krs-btn krs-btn--primary" data-krs-open="share">Share</button>
<dialog class="krs-sheet" id="share" aria-labelledby="share-title">
  <button class="krs-sheet__grabber" aria-label="Close"></button>
  <div class="krs-sheet__head"><h2 id="share-title">Share</h2><button class="krs-icon-btn" data-krs-close aria-label="Close">…</button></div>
  <div class="krs-sheet__body">…</div>
  <div class="krs-sheet__actions"><button class="krs-btn krs-btn--primary" data-krs-close>Done</button></div>
</dialog>
```

Glass versions: add `krs-glass` to `.krs-btn`, `.krs-segmented`, `.krs-widget` or `.krs-list`.
Events: tab bars and segmented controls fire `krs-change` with `detail.index`.

## Behaviour already handled, do not rebuild it

- Spring motion (`--krs-spring`) and `prefers-reduced-motion`. In Chromium, the system "Reduce transparency" setting makes glass solid.
- Edge refraction in Chromium (HTTPS or localhost). Safari, Firefox and every iOS browser get clear glass. Devices reporting under 4 GB RAM or under 4 cores skip refraction; `<html data-krs-lens="off">` turns it off everywhere.
- Keyboard, click and ARIA for tabs, segments, switches and sheets. Use `<div class="krs-tabbar">`, not `<nav>`: it becomes a tablist.

## Before you finish, check

- Every glass element has photos or colorful content behind it.
- Color appears in one or two places on the screen, not everywhere.
- Look at the page in light and dark mode, and at a 375px-wide viewport.
