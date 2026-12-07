<h1 align="center">Krs UI</h1>

<p align="center"><b>网页上真正的液态玻璃。</b><br>不是又一个模糊滤镜。</p>

<p align="center"><a href="https://krska98.github.io/krs-ui/"><b>在线演示</b></a> · <a href="README.md">English</a></p>

<p align="center">
  <img src="docs/hero.webp" alt="Krs UI：照片在玻璃 Tab 栏下滚动、边缘被弯折，选中块鼓成玻璃透镜、拖动切换 Tab，下拉关闭玻璃弹窗" width="380">
</p>

网上大多数「液态玻璃」，其实就是一个白色方块加 `backdrop-filter: blur(20px)`。那是毛玻璃，iOS 2013 年就有的样子。

iOS 26 的玻璃不一样：它是**清透**的，**边缘会像真的玻璃一样弯折后面的光线**。Krs UI 在浏览器里做到了这一点，并在这之上做好了整套 iOS 26 界面：导航栏、弹窗、控件、小组件，浅色和深色模式，还有带回弹的动效。

一个 CSS 文件，一个小小的 JS 文件，零依赖。

```bash
npm i krs-ui
```

## 一眼看懂

| | 常见的「毛玻璃」CSS | **Krs UI** |
|---|---|---|
| 玻璃边缘弯折后面的光线 | ❌ | ✅ 真正的 SVG 折射 |
| 中间清透，不是一片奶白 | ❌ `blur(20px)` 加白色 | ✅ 3px 模糊、20% 染色 |
| 完整的 iOS 26 界面 | ❌ 一张卡片或一个按钮 | ✅ 12 个组件，一套规格 |
| 像 iOS 一样拉伸回弹的 Tab 透镜、下拉关闭弹窗 | ❌ | ✅ |
| 浅色和深色，用 iOS 系统色 | 部分 | ✅ |
| Safari、Firefox、低端手机 | 坏掉或发灰 | ✅ 自动降级 |
| 减弱动态效果、键盘、读屏软件 | 很少 | ✅ |
| 教会你的 AI 用这套风格 | ❌ | ✅ 自带 Claude Code 技能包 |
| 体积 | | **压缩后约 12KB**，零依赖 |

## 为什么选 Krs UI

- **真的会折射。** 在 Chrome 内核的浏览器里，每块玻璃都有自己的透镜：一张 SVG 位移图，只弯折边缘，中间保持清楚。位移图按元素尺寸生成一次，不逐帧计算。
- **清透，不是磨砂。** 轻模糊、薄染色、内侧高光做出厚度，再加一圈左上亮、右下渐弱的镜面亮边。
- **一整套体系，不是一个特效。** 网站导航栏、带大标题的 App 导航栏、可以拖动玻璃透镜的 Tab 栏、分段控件、iOS 26 加宽开关、分组列表、小组件、玻璃图标、底部弹窗。间距、字体、圆角、颜色全部一套规格。
- **其他浏览器也体面。** Safari 和 Firefox 显示干净的清透玻璃；内存不到 4GB 或少于 4 核的设备不做折射；在 Chrome 内核浏览器里，系统打开「降低透明度」时玻璃变成实心。
- **手感对。** Tab 栏透镜逐帧对照 iOS 真机做：鼓起后比栏还高，随速度拉长，过冲再停稳，全部用真正的弹簧物理。还有按压反馈、下拉关闭弹窗，并尊重「减弱动态效果」设置。
- **无障碍。** Tab 和分段控件有 ARIA 角色、焦点轮转和方向键切换，普通点击也能选中（读屏软件、语音控制都能用）；弹窗用原生 `<dialog>`，开关是真正的复选框；次要文字的对比度调到符合 WCAG AA。
- **自带 AI 技能包。** 放进 Claude Code，AI 就会按这套风格做页面，而不是瞎猜（见 [AI 技能包](#ai-技能包)）。

## 快速开始

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/krs-ui@0.1/src/krs.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/krs-ui@0.1/src/krs.js"></script>

<body class="krs-root">
  <!-- 玻璃后面一定要有东西：照片、视频、地图或彩色内容 -->
  <header style="background: url(photo.jpg) center/cover; min-height: 60vh">
    <nav class="krs-navbar krs-glass">
      <a class="krs-navbar__brand" href="/">品牌</a>
      <div class="krs-navbar__end">
        <a class="krs-btn krs-btn--primary krs-btn--sm" href="#">开始使用</a>
      </div>
    </nav>
  </header>
</body>
```

用打包工具时：

```js
import "krs-ui/css";
import { init } from "krs-ui";
```

直接在网页里加载时，脚本会在页面加载后自动初始化。如果界面是后来才渲染的（React、Vue、Svelte），等它进入页面后调用一次 `init(容器元素)`。`init` 会返回一个清理函数。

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

`aria-selected` 只在第一次渲染时设置，之后交给库来管；选中了哪个，从 `krs-change` 事件里读。

## 组件

| 组件 | 写法 | 说明 |
|---|---|---|
| 玻璃材质 | `.krs-glass` | 放在照片或彩色内容上面。后面什么都没有的玻璃只是一块灰。 |
| 网站导航栏 | `.krs-navbar` | 悬浮胶囊。 |
| App 导航栏 | `.krs-appbar` + `.krs-large-title` | `.krs-large-title` 要紧跟在导航栏后面、放在同一个父元素里。大标题滚走后出现小标题。如果页面是在某个盒子里滚动，给那个盒子加 `data-krs-scroll`。 |
| Tab 栏 | `.krs-tabbar-wrap` > `div.krs-tabbar` > `button.krs-tab` | 按下时选中块鼓成透明玻璃透镜，弹到点中的 Tab，也能按住拖过去，停稳后缩回灰色胶囊。 |
| 按钮 | `.krs-btn`、`.krs-btn--primary`、`.krs-icon-btn` | 胶囊形；加 `.krs-glass` 变玻璃版。 |
| 分段控件 | `.krs-segmented` > `button.krs-segment` | 滑块会滑动。 |
| 开关 | `<input type="checkbox" class="krs-switch" role="switch">` | iOS 26 加宽开关，按住时圆钮拉长。 |
| 分组列表 | `.krs-list` > `li.krs-row` | iOS「设置」样式，可用 `.krs-row__icon`、`.krs-row__value`。可点的行写成 `<li><a class="krs-row krs-row--link" href="…">`。 |
| 小组件 | `.krs-widget` | 彩色小标题、圆体大数字、一行粗体加一行灰字；`.krs-ring` 做圆环进度。 |
| 玻璃图标 | `.krs-app-icon.krs-glass` | 透明玻璃、同色柔光、里面放全彩物件。 |
| 底部弹窗 | `<dialog class="krs-sheet">` | 手机上从底部浮起，电脑上居中。用 `data-krs-open="id"` 打开；用 `data-krs-close`、Esc、点外面或下拉抓手关闭。 |
| 照片上 | `.krs-on-media` | 包住放在照片上的内容：文字变白、玻璃更通透。 |

Tab 栏和分段控件切换时会发出 `krs-change` 事件，`detail.index` 是选中的序号。每个组件也有对应的 JS 函数（`tabbar`、`segmented`、`sheet`、`appbar`、`lens`），返回的对象带 `destroy()`。每个组件的完整写法见 [`demo/index.html`](demo/index.html) 和 [AI 技能包](skill/krs-ui/SKILL.md)。

## 自定义

所有样式都是 CSS 变量，常用的几个：

```css
:root {
  --krs-tint: var(--krs-blue);    /* 选中 Tab、焦点框的颜色 */
  --krs-glass-blur: 3px;          /* 保持低值：液态玻璃是清透的 */
  --krs-glass-lens: 1.4;          /* 折射强度，0 为关闭 */
  --krs-glass-tone: 1.1;          /* 玻璃后面画面的亮度 */
  --krs-spring: cubic-bezier(.3, 1.3, .4, 1);
}
```

深色模式跟随系统，并自动换成 iOS 深色模式的系统色。也可以用 `<html data-theme="dark">` 或 `"light"` 强制。用 `<html data-krs-lens="off">` 或 `"on"` 统一关掉或打开折射。

折射相关的设置要在页面加载前设好。已经生成的玻璃，只有在尺寸变化或调用 `lens(el).rebuild()` 时才会读取新的 `--krs-glass-lens`。

## 浏览器支持

| | 清透玻璃 | 边缘折射 |
|---|---|---|
| Chrome、Edge、Opera、三星浏览器（电脑和安卓） | ✅ | ✅ |
| Safari（Mac、iPhone）以及 iPhone 上所有浏览器 | ✅ | 退回清透玻璃 |
| Firefox | ✅ | 退回清透玻璃 |
| 不支持 `backdrop-filter` 的浏览器 | 更不透明、清楚可读 | |

折射需要安全环境（HTTPS 或 localhost）。iPhone 上的 Chrome 用的是 WebKit 内核，所以显示清透玻璃。

## AI 技能包

Krs UI 附带一个 Claude Code 技能包，教 AI 这些组件的用法，以及保持 iOS 26 风格的规矩：克制、玻璃只用在悬浮层、每块玻璃后面都要有彩色内容。

```bash
mkdir -p ~/.claude/skills && cp -r node_modules/krs-ui/skill/krs-ui ~/.claude/skills/
```

之后让它做「iOS 风格的落地页」或「液态玻璃仪表盘」，它就会用 Krs UI。

## 运行演示

```bash
npx serve .
```

打开 `/demo/`，滚动照片、拖动 Tab 栏，看玻璃边缘。也可以直接打开[在线演示](https://krska98.github.io/krs-ui/)（用 Chrome 或 Edge 才能看到折射）。

## 在任何网站上试试

[**Krs Glass**](https://github.com/KrsKa98/krs-glass) 是基于 Krs UI 做的 Chrome 插件，能把任何网站（从 YouTube 到 Reddit）的导航栏、菜单和按钮变成同样会折射的液态玻璃。

## 致谢

`demo/photos/` 里的照片来自 [Pexels](https://www.pexels.com)，按 [Pexels 许可](https://www.pexels.com/license/) 使用，不属于 MIT 许可范围，也不在 npm 包里。Pexels 照片编号：16844681、41339830、31854533、33954058、22940236、33562216、10081951、34882731。

Krs UI 是独立项目，与苹果公司无关，未获其赞助或认可。Apple 是苹果公司的商标，Liquid Glass 是苹果对 iOS 26 设计材质的称呼。IOS 是思科（Cisco）在美国和其他国家的商标或注册商标，经授权使用。

## 许可证

MIT © KrsKa
