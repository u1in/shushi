---
name: u1in-shushi
description: Use when using @u1in/shushi-core for vertical arithmetic, grid macros, GridScene, or DOM/SVG rendering, using Shushi in LaTeX, or exporting grid macros as SVG or PNG with shushi-image.
metadata:
  version: 1.9.0
---

# `u1in-shushi` Skill

在宿主项目中用 `@u1in/shushi-core` 计算竖式、生成可编辑宏源码并渲染。第三方项目从这个公开 npm 包导入 API，浏览器样式从其公开 CSS 子路径导入。

## 选用入口

- 在 `.tex` 文档中使用竖式时，选用独立的 `shushi.sty`（非 npm 包，需 LaTeX 2022-06-01 或更新版本、PGF/TikZ 与 xint，支持 pdfLaTeX、XeLaTeX、LuaLaTeX）。算式使用 `\shushi{356+278}`，支持两个非负小数的单一加、减、乘、长除以及正整数质因数分解；组合算式、公因数和进制转换不在 LaTeX 出口范围内。分号行最简宏使用 `\shushiMacro{...}`。长除法默认最多五位小数，整数商和余数用 `\shushi[division=remainder]{17/5}`。安装、选项与最简宏范围见[原生 LaTeX 出口参考](references/latex.md)。
- 在 KaTeX 公式中使用竖式时，安装 `katex` 与核心包，将 `createKatexMacros()` 传给 `macros`，使用 `\shushi{...}` 或 `\shushiMacro{...}`；见[安装参考](references/installation.md)。
- 在 MathJax 4 网页公式中使用竖式时，加载独立 `shushi-mathjax.js`，使用 `\shushi{356+278}` 或 `\shushiMacro{...}`；安装和限制见[安装参考](references/installation.md)。
- 需要网页或 Node.js 竖式时，使用 `shushi()` 或 `shushiCore()` 输出 DOM/SVG。
- 将宏导出为 SVG 或 PNG 时，使用 `@u1in/shushi-image` 的 API 或 `shushi-image` 命令。CLI 接收宏源码参数，支持用 `--config` 读取 JSON 配置。见[安装参考](references/installation.md#图片导出-cli)和[导出工作流](references/workflows.md#导出宏图片文件)。
- 用户给出算式时调用 `shushi(expression, options?)`。普通加减乘从左到右计算，乘号也接受 `*`、`x`、`X`。长除法单独输入，如 `10230 ÷ 25` 或 `10230 / 25`。短除法的 `|48` 表示质因数分解，`|12 18` 表示自动试除求公因数，`(13)2` 表示转为二进制。
- 请求已经结构化或明确要求指定短除法除数等细节时，调用 `shushiCore(request)`。结构化长除法使用 `divisor` 和 `dividend`，底层 `computeDivision` 的位置参数也按除数、被除数顺序传入。
- 只取计算过程时使用 `compute*`；从计算过程生成源码时使用 `create*MacroSource`；手写宏使用 `compileMacro`；已有 `GridScene` 时可直接用对应渲染器。

加减乘和长除法接受非负十进制小数，短除法使用整数。大数和需要保留输入小数位时使用字符串。播放竖式时，每次调整 `settings.visibleStepCount` 并由门户重新生成场景；总步数可从 `computation.calculationSteps.length` 读取。乘法默认隐藏零乘数的部分积行，需要显示时设置 `showZeroMultiplicationSteps: true`；这不影响计算和播放步数。

## 安装、渲染与编辑

按宿主项目的包管理器安装 `@u1in/shushi-core`，然后在 Node.js 中调用 `shushi('2 + 3')` 验证。运行环境、验证命令和浏览器样式见[安装参考](references/installation.md)。

门户返回 `computation`、`source`、`scene`、`rendered` 和 `inspection`。默认 `svg-string` 适用于 Node.js、SSR 和文件导出；浏览器可选 `div` 或 `svg`，需要挂载时传 `el`，并按需导入 `@u1in/shushi-core/renderer.css`。独立 SVG 可用 `embedFont: true` 嵌入内置字体。计算过程、宏源码和 `GridScene` 在渲染之前就已生成。

手写宏优先用简易语法，例如 `3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;`。从 `@u1in/shushi-core` 5.0.0 起，计算器生成的宏不包含样式 `KV`，自动配色默认关闭。向门户或宏编译器传入 `colorTheme` 来启用，或在显式宏中使用 `KV(autoColor, true)` 启用内置主题。复制计算器生成的宏用 `minifyMacroForCopy(source)`；需要显式结构或场景配置时用 `completeMacro(source)`。可视化编辑用 `createMacroAstInspection`；用 `updateElementSymbol` 把居中文字改为 `SQ`、`TRI`、`RND`，再用返回的 `scene` 渲染、`source` 或 AST 回写。该接口从 `@u1in/shushi-core` 4.3.0 开始提供；细节见 [API 参考](references/api.md)。

## 按需查阅

- [原生 LaTeX 出口参考](references/latex.md)：宏包安装、原生 LaTeX 范围、选项与最简宏限制。
- [宏语法快速开始](references/macro-syntax.md) 用于手写、编辑和排查宏源码，涵盖简易语法、宏命令、短除法和常见错误。
- [安装参考](references/installation.md)：运行时、registry、安装验证和浏览器样式。
- [API 参考](references/api.md)：表达式、结构化请求、宏编辑及渲染选项。
- [公开导出](references/public-exports.md)：各层 API 和公开类型速查。
- [实现工作流](references/workflows.md)：表达式渲染、播放、宏编辑、场景复用和图片导出。
- [故障排查](references/troubleshooting.md)：输入、渲染、宏语法和 AST 编辑。
