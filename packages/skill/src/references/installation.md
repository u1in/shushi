# Shushi 安装参考

本页说明如何获取和验证 Shushi 的使用入口。要把 `u1in-shushi` 本身装到 Agent，参阅 Skill 发布目录中的 `INSTALL.md`。

原生 LaTeX 文档使用独立的 `shushi.sty`，不通过 npm 发布。从[原生 LaTeX 下载页](https://u1in.github.io/shushi/doc/latex.html)获取 ZIP，把 `shushi.sty` 放到主 `.tex` 文件旁（或与示例一起上传 Overleaf），在导言区用 `\usepackage{shushi}` 加载。需要 LaTeX 2022-06-01 或更新版本、PGF/TikZ 和 xint，可用 pdfLaTeX、XeLaTeX 或 LuaLaTeX 编译。

## MathJax 网页

使用 MathJax 4 时，从 [GitHub Releases](https://github.com/u1in/shushi/releases) 下载独立 `shushi-mathjax.js`，按 [MathJax 教程](https://u1in.github.io/shushi/doc/tutorials/mathjax.html) 在加载 MathJax 前配置组件路径及 `tex.packages`。公式使用 `\shushi{算式}` 或 `\shushiMacro{网格宏}`。该文件不是 `shushi.sty`，也不包含 MathJax；MathJax 3 及更早版本不受支持。

## 图片导出 CLI

通过 npm 安装 `shushi-image` 命令。

```bash
npm install -g @u1in/shushi-image
```

也可下载对应平台的独立程序，将示例中的 `shushi-image` 换成可执行文件路径。[GitHub Releases](https://github.com/u1in/shushi/releases)

将带引号的宏源码作为一个参数传入，生成 SVG 文件以验证命令。

```bash
shushi-image "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.svg
```

PNG、配置文件和标准输入见[导出工作流](workflows.md#导出宏图片文件)。在 Node.js 项目中调用图片导出 API 时，使用宿主包管理器添加 `@u1in/shushi-image` 依赖。

## 安装前

`@u1in/shushi-core` 要求 Node.js `>=16.6`。发布 JavaScript 使用 ES2019 语法级别，旧版 Webpack 宿主通常可以直接解析；这不包含针对旧浏览器 DOM 或其他运行时 API 的 polyfill。

在宿主项目根目录确认：

```bash
test -f package.json
node --version
npm --version
npm config get registry
```

遵循宿主项目已有的包管理器和 registry，不要自动切换环境或修改 `.npmrc`。

## 安装

```bash
npm install @u1in/shushi-core@latest
```

pnpm/Yarn 项目继续使用原包管理器：

```bash
pnpm add @u1in/shushi-core@latest
yarn add @u1in/shushi-core@latest
```

## 验证

```bash
npm view @u1in/shushi-core dist-tags.latest
npm ls @u1in/shushi-core --depth=0
node --input-type=module -e "import { shushi } from '@u1in/shushi-core'; const result = shushi('2 + 3'); if (result.computation.sumDigits !== '5' || result.scene.elements.length === 0) throw new Error('shushi 验证失败'); console.log(result.scene.ariaLabel)"
```

默认 `shushi` 使用 `svg-string`，所以这个验证不需要浏览器或 jsdom。

## 原生 LaTeX 验证

LaTeX 压缩包内的 `example.tex` 可直接验证宏包，输出 `example.pdf` 即编译通过：

```bash
xelatex example.tex
```

## 浏览器验证

```typescript
import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const host = document.querySelector('#result')
const { rendered } = shushi('356 + 278', {
  renderMode: 'div',
  el: host ?? undefined,
})

if (!(rendered instanceof HTMLElement)) throw new Error('DOM 渲染验证失败')
```

不要在 Node.js/SSR 中调用 `renderDomGrid` 或 `renderSvgGrid`；需要字符串时使用默认 `svg-string` 或 `renderSvgString`。

## 安装故障边界

- `npm view` 404：检查包名和 registry，不要替换为工作区本地路径。
- `npm ls` 为空：确认安装命令在宿主项目根目录执行。
- `ERR_MODULE_NOT_FOUND`：检查依赖树和锁文件，不要修改 TypeScript 配置绕过导入错误。
- `document is not defined`：把 DOM/SVG 渲染移到浏览器，或改用 `svg-string`。
- 页面主题或默认字体缺失：浏览器入口导入 `@u1in/shushi-core/renderer.css`，它包含默认 STIX Two Math 和宿主主题入口；基础图元样式已由渲染器内联。若改用其他字体，改导入 `renderer-without-font.css` 并补充对应字体 CSS。

KaTeX 宿主安装 `katex` 和 `@u1in/shushi-core`，将 `createKatexMacros()` 的结果传入 KaTeX 的 `macros`，浏览器需加载 KaTeX CSS。命令与选项见 [KaTeX 教程](https://u1in.github.io/shushi/doc/katex.html)。
