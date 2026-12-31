<p align="center">
  <img src="https://raw.githubusercontent.com/u1in/shushi/main/packages/web/public/shushi-logo-light.svg" width="96" alt="Shushi Logo" />
</p>

<h1 align="center">竖式·Shushi</h1>

[![npm version](https://img.shields.io/npm/v/%40u1in%2Fshushi-core?logo=npm)](https://www.npmjs.com/package/@u1in/shushi-core)
[![npm downloads](https://img.shields.io/npm/dm/%40u1in%2Fshushi-core?logo=npm)](https://www.npmjs.com/package/@u1in/shushi-core)
[![GitHub stars](https://img.shields.io/github/stars/u1in/shushi?logo=github)](https://github.com/u1in/shushi/stargazers)
[![GitHub issues](https://img.shields.io/github/issues/u1in/shushi)](https://github.com/u1in/shushi/issues)
[![GitHub license](https://img.shields.io/github/license/u1in/shushi)](https://github.com/u1in/shushi/blob/main/LICENSE)
[![Deploy GitHub Pages](https://github.com/u1in/shushi/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/u1in/shushi/actions/workflows/deploy-pages.yml)

**把加减乘除的每一步，排成可编辑、可播放的教学竖式。**

Shushi 是一个竖式生成与排版工具。输入算式或网格宏，可以生成保留进位、借位、部分积、试商和余数的竖式，在 LaTeX 文档或网页中排版，也可以用 CLI 将网格宏导出为 SVG 或 PNG。

## 核心能力示意

同一组示例，支持多种接入方式：

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/u1in/shushi/main/docs/assets/shushi-showcase-dark.png" />
    <img src="https://raw.githubusercontent.com/u1in/shushi/main/docs/assets/shushi-showcase-light.png" width="640" alt="Shushi：同一组算式排成单色教学竖式" />
  </picture>
</p>

同一组输入在不同出口的写法：

| 出口           | 一道算式              | 手写最简宏                                                            |
| -------------- | --------------------- | --------------------------------------------------------------------- |
| LaTeX          | `\shushi{356+278}`    | `\shushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`               |
| KaTeX          | `\shushi{356+278}`    | `\shushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`               |
| MathJax 4      | `\shushi{356+278}`    | `\shushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`               |
| 网页 / Node.js | `shushi('356 + 278')` | `compileMacro('3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;')`             |
| CLI            | —                     | `shushi-image "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.svg` |

想交互修改算式、查看步骤播放效果，可以直接打开[在线主页](https://u1in.github.io/shushi/)试用。

- **运算**：加、减、乘、长除法、短除法（质因数分解、公因数、2–36 进制转换），以及按书写顺序执行的组合加减乘。
- **输出**：原生 LaTeX 宏包（pdfLaTeX / XeLaTeX / LuaLaTeX）、MathJax 4 插件、KaTeX 宏、DOM/CSS、SVG 和 SVG 字符串，以及 CLI 导出的 SVG 和 PNG 图片。
- **过程**：每次计算同时保留逐步过程数据、可复制编辑的宏源码和统一的 `GridScene`，可用于教学播放、检查和二次开发。

## 快速开始

### 1. 在 Overleaf 或 LaTeX 文档中排版竖式

环境：LaTeX 2022-06-01 或更新版本，支持 pdfLaTeX、XeLaTeX、LuaLaTeX。

1. 从[下载页](https://u1in.github.io/shushi/doc/latex.html)下载 ZIP，将 `shushi.sty` 放到主 `.tex` 文件旁，或上传到 Overleaf 项目；
2. 在导言区加载宏包并输入算式：

```latex
\usepackage{shushi}
\shushi{356+278}
```

预期：编译后的 PDF 中生成保留进位过程的教学竖式。完整步骤见 [原生 LaTeX 教程](https://u1in.github.io/shushi/doc/latex.html)。

### 2. 在 KaTeX 公式中输入竖式

安装 KaTeX 和核心包：

```bash
npm install katex @u1in/shushi-core
```

在浏览器中加载 KaTeX 样式，并将宏表传入 `macros` 选项：

```typescript
import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const element = document.createElement('div')
document.body.append(element)
const formula = String.raw`\shushi{356+278}`
katex.render(formula, element, { macros: createKatexMacros() })
```

预期：页面显示保留进位过程的加法竖式。Node.js、SSR 和更多选项见 [KaTeX 教程](https://u1in.github.io/shushi/doc/katex.html)。

### 3. 需要过程数据或细粒度控制的开发者

环境：网页或 Node.js（Node.js ≥ 16.6）项目。

```bash
npm install @u1in/shushi-core
```

```typescript
import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const element = document.querySelector('#result')
const { computation, source, scene, rendered } = shushi('356 + 278', {
  renderMode: 'div',
  el: element ?? undefined,
})
```

自动配色默认关闭。向 `shushi` 或 `shushiCore` 传入 `colorTheme` 可开启语义配色。

需要明确指定运算类型、短除法模式、步骤显示或渲染方式时，改用 `shushiCore({ operation, ... })`。完整步骤见 [网页与 Node.js 教程](https://u1in.github.io/shushi/doc/tutorials/web-api.html)，参数见 [`shushi`](https://u1in.github.io/shushi/doc/technical/api/shushi.html) 与 [`shushiCore`](https://u1in.github.io/shushi/doc/technical/api/shushiCore.html) 参考。

### 4. 在 MathJax 网页中输入竖式

从 [GitHub Releases](https://github.com/u1in/shushi/releases) 下载 `shushi-mathjax.js`，放在网页旁，然后在加载 MathJax 4 前配置插件：

```html
<script>
  window.MathJax = {
    loader: { paths: { shushi: '.' }, load: ['[shushi]/shushi-mathjax.js'] },
    tex: { packages: { '[+]': ['shushi'] }, inlineMath: [['$', '$']] },
  }
</script>
<script defer src="https://cdn.jsdelivr.net/npm/mathjax@4/tex-svg.js"></script>

<p>$\shushi{356+278}$</p>
```

通过本地 HTTP 服务打开网页，即可看到加法竖式。插件与 MathJax 本身需要分别加载；手写宏、更多算式和使用限制见 [MathJax 教程](https://u1in.github.io/shushi/doc/tutorials/mathjax.html)。

### 5. 用 CLI 将宏导出为图片

用 CLI 导出图片时，先安装 `shushi-image`。

```bash
npm install -g @u1in/shushi-image
```

也可下载独立程序，把示例中的 `shushi-image` 换成可执行文件的路径。[GitHub Releases](https://github.com/u1in/shushi/releases)

把宏源码放在引号里传给命令。默认导出 SVG，加上 `--format png` 即可导出 PNG。

```bash
shushi-image "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.svg
shushi-image --format png "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png
```

打开 `result.svg` 或 `result.png`，可看到保留进位过程的加法竖式。配置文件和标准输入的用法见导出指南。[CLI 教程](https://u1in.github.io/shushi/doc/tutorials/cli.html) · [导出指南](https://u1in.github.io/shushi/doc/guides/macro-image.html)

## 文档入口

按当前任务进入对应页面，完整文档位于[文档站](https://u1in.github.io/shushi/doc/)：

| 我想……                               | 去哪里                                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------------------------- |
| 在 Overleaf / LaTeX 文档中排版竖式   | [原生 LaTeX 教程](https://u1in.github.io/shushi/doc/latex.html)                               |
| 在 MathJax 4 网页公式中输入竖式      | [MathJax 教程](https://u1in.github.io/shushi/doc/tutorials/mathjax.html)                      |
| 在网页或 Node.js 中生成、渲染竖式    | [网页与 Node.js 教程](https://u1in.github.io/shushi/doc/tutorials/web-api.html)               |
| 用 CLI 将宏导出为 SVG 或 PNG         | [CLI 图片导出教程](https://u1in.github.io/shushi/doc/tutorials/cli.html)                      |
| 控制运算步骤显示、获取过程数据并播放 | [操作指南：过程数据与步骤播放](https://u1in.github.io/shushi/doc/guides/step-playback.html)   |
| 排查输入、渲染或宏源码问题           | [操作指南：常见问题与排查](https://u1in.github.io/shushi/doc/guides/troubleshooting.html)     |
| 查阅门户、宏和渲染 API               | [参考总览](https://u1in.github.io/shushi/doc/reference/)                                      |
| 手写或修改网格宏源码                 | [宏语言参考](https://u1in.github.io/shushi/doc/macro/快速开始.html)                           |
| 理解计算、布局与渲染为何分层         | [解释：一条竖式怎样从输入到画面](https://u1in.github.io/shushi/doc/explain/architecture.html) |

## 场景与能力

| 场景            | 可以做什么                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 文档与题库排版  | 在 LaTeX 文档中直接输入算式或手写网格宏，随正文排版。                                                                                      |
| 交互教学页面    | 用网页 API 挂载 DOM 或 SVG 竖式，逐步播放进位、借位、部分积和试商。                                                                        |
| SSR、导出与截图 | 用 `svg-string` 模式在 Node.js 中生成 SVG 字符串，支持嵌入内置字体。                                                                       |
| 命令行图片导出  | `shushi-image` 接收宏源码参数，省略参数时从标准输入读取，从标准输出导出 SVG 或 PNG。                                                       |
| 检查与二次编辑  | 从返回结果读取过程数据 `computation`、可编辑宏源码 `source`、场景 `scene` 和 AST 检查器 `inspection`。                                     |
| AI Agent 接入   | 安装 `u1in-shushi` Skill：`把这个技能装到你自己身上，装完确认它能用：https://github.com/u1in/shushi/tree/skill-release/skills/u1in-shushi` |

## 链接与贡献

- 项目主页：https://u1in.github.io/shushi/
- 在线文档：https://u1in.github.io/shushi/doc/
- 问题反馈：https://github.com/u1in/shushi/issues
- 包说明：[`@u1in/shushi-core`](https://github.com/u1in/shushi/blob/main/packages/core/README.md) · [原生 LaTeX 宏包](https://github.com/u1in/shushi/blob/main/packages/latex/README.md) · [命令行图片导出 `@u1in/shushi-image`](https://github.com/u1in/shushi/blob/main/packages/image/README.md)
- 贡献：欢迎提交 Issue 或 Pull Request；代码与规则变更请同步更新文档和测试，提交前运行 `npm run quality:check`、`npm run typecheck`、`npm run test`、`npm run build`。
- 许可证：[MIT](./LICENSE)
