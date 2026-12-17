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

Shushi 是一个面向网页、Node.js 和 LaTeX 的竖式计算与排版工具。它会保留进位、借位、部分积、试商和余数等教学过程。

在网页和 Node.js 中，计算器产生过程数据，布局器生成可编辑的宏源码，宏编译器将源码统一转换为 `GridScene`，再由 DOM/CSS、SVG 或 SVG 字符串渲染器输出。

你可以使用它来：

- 在网页中生成可交互、可播放的加减乘除竖式；
- 在 Node.js 或 SSR 中计算过程并输出 SVG 字符串；
- 直接编辑宏源码，精确控制行列、对齐、文字和线条；
- 使用统一的 `GridScene` 同时驱动 DOM 和 SVG 渲染；
- 为教学工具、数学练习、计算器和无障碍文本摘要提供结构化过程数据。

[在线主页](https://u1in.github.io/shushi/) · [在线文档](https://u1in.github.io/shushi/doc/) · [原生 LaTeX 使用方式](https://u1in.github.io/shushi/doc/latex.html) · [KaTeX 使用方式](https://u1in.github.io/shushi/doc/katex.html)

## 安装

一般应用只需要安装统一入口 `@u1in/shushi-core`。它同时提供计算器、竖式布局、宏解析与编译、网格工具以及 DOM/SVG/SVG 字符串渲染器，并自带 TypeScript 类型声明。

### npm 安装

```bash
npm install @u1in/shushi-core
```

### 运行环境与构建兼容性

`@u1in/shushi-core` 发布的 JavaScript 产物使用 ES2019 语法级别，兼容仍使用旧版 Webpack 解析器的宿主；包声明的 Node.js 运行时最低版本为 `16.6`。浏览器 DOM/SVG 渲染仍需要现代浏览器提供对应的标准 DOM API，Node.js 或 SSR 请使用默认的 `svg-string` 模式。

### 品牌图标

包内同时发布了固定品牌色的 `@u1in/shushi-core/logo.svg` 和 `@u1in/shushi-core/logo-dark.svg`，分别对应浅色和深色背景，可以直接作为 `<img src="..." alt="Shushi" />` 使用。两个导出都不提供颜色覆盖，确保项目 logo 在不同宿主中保持一致。

### Skill 安装

把下面这句话复制到你的 Agent 对话。

```text
把这个技能装到你自己身上，装完确认它能用：https://github.com/u1in/shushi/tree/skill-release/skills/u1in-shushi
```

## 使用

### 源代码实现

通常只需要调用一个门户 API，就能把 `356 + 278` 计算、生成可编辑宏源码并显示为 DOM 竖式：

```ts
import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const host = document.querySelector('#result')
const { computation, source, rendered, inspection } = shushi('356 + 278', {
  renderMode: 'div',
  el: host ?? undefined,
})

console.log(computation.sumDigits) // '634'
console.log(source) // 可保存、复制或交给宏编辑器继续修改
console.log(rendered) // HTMLElement；已自动挂载到 host
const updated = inspection.updateElementText('grid-element-id', '9')
console.log(updated.source) // AST 更新后的宏源码
const square = inspection.updateElementSymbol('grid-element-id', 'SQ') // 居中文字改成方框符号
const withoutStrike = inspection.removeElementStrike('grid-strike-id') // STRIKE 删除；STRIKEDOT 回退为 DOT
```

`shushi` 会先解析表达式，再调用结构化高级入口 `shushiCore` 完成“计算 → 宏源码 → GridScene → 渲染”，并返回 `computation`、`source`、`scene`、`rendered` 和 `inspection`。每个计算器结果都包含按执行顺序产生的 `calculationSteps`：补零、等值移动、小数点、进/借位、部分积和试商都是计算器步骤；每项仅包含当下可验证的前缀数据。播放的 `visibleStepCount` 只投影该数组前缀，布局不会另行生成计算事件。加法、减法、乘法和长除法可使用非负小数（如 `1.2 + 3.04`、`8.7 - 0.89`、`1.2 × 3.4`、`34.5 ÷ 5`）；短除法仍只接受整数。连续加、减、乘支持 `+`、`-`、`×`、`*` 和 `x` 并按文本从左到右执行；组合计算会扁平返回所有单项步骤供检查。质因数分解使用 `|48`，公因数使用 `|12 24`（算法自动试除），进制转换使用 `(124)2`。`renderMode` 支持 `div`、`svg`、`svg-string`，省略时默认为 `svg-string`；`div` / `svg` 只适用于客户端 DOM，`svg-string` 可用于客户端和服务端。传入 `el` 时，客户端渲染结果会自动挂载到该元素下。

乘法默认隐藏乘数为零的部分积行，例如 `shushi('1.5 * 1.05')`；设置 `settings: { showZeroMultiplicationSteps: true }` 可显示。该选项也适用于组合运算，不改变计算结果和播放步数。

加、减、乘的布局设置支持 `useMinimalDecimalResult`，默认关闭；开启后，完整小数结果末尾的一个 `0` 会以 `STRIKE` 删除线标记。例如 `shushi('0.18 + 0.12', { settings: { useMinimalDecimalResult: true } })` 仍返回 `sumText === '0.30'`，只改变结果行的教学标记，不增加播放步数。

需要逐层检查、保存中间宏或实现高级定制时，也可以显式调用底层链路：

```ts
import { compileMacro, computeAddition, createAdditionMacroSource } from '@u1in/shushi-core'

const computation = computeAddition('356', '278')
const source = createAdditionMacroSource(computation)
const scene = compileMacro(source, { fontFamily: 'STIX Two Math' })
```

如果需要 SVG DOM，把渲染模式改为：

```ts
const { rendered } = shushi('356 + 278', {
  renderMode: 'svg',
  el: document.querySelector('#result') ?? undefined,
})
```

服务端或 SSR 使用 `renderMode: 'svg-string'`，读取返回值中的 `rendered` 字符串即可。

### Skill 实现

安装 Skill 后，将下面的指令复制到你的代码 Agent：

```text
$u1in-shushi 请开始交互式竖式实现。
```

### 原生 LaTeX

从[下载页](https://u1in.github.io/shushi/doc/latex.html)下载 ZIP，将 `shushi.sty` 放到主 `.tex` 文件旁，再用 pdfLaTeX、XeLaTeX 或 LuaLaTeX 编译。压缩包内附完整示例。

```latex
\usepackage{shushi}

% 在文档正文中输入算式或分号行最简宏
\Shushi{356+278}
\ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}
```

宏包独立发版，安装依赖及长除法选项见[宏包说明](https://github.com/u1in/shushi/blob/main/packages/latex/README.md)。

### KaTeX

安装 `katex` 和 `@u1in/shushi-core`（5.3.0 或更新版本），将 `createKatexMacros()` 传给 KaTeX 的 `macros` 选项，即可在公式中输入算式或网格宏。

```typescript
import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const macros = createKatexMacros()
const formula = String.raw`\Shushi{356+278} = \ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`
const html = katex.renderToString(formula, { macros, displayMode: true })
```

浏览器也可使用 `katex.render`。安装及版本说明见 [KaTeX README](https://github.com/u1in/shushi/blob/main/packages/katex/README.md)，长除法选项、输入范围和完整示例见 [KaTeX 使用文档](https://u1in.github.io/shushi/doc/katex.html)与 [API 说明](https://u1in.github.io/shushi/doc/technical/api/createKatexMacros.html)。

## 选择合适的 API

| 需求                                 | 推荐链路                                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 根据算式直接得到过程、可编辑宏和场景 | `shushi('356 + 278', option)`                                                                                                               |
| 以结构化请求精确控制全部模式         | `shushiCore({ operation, ... })`                                                                                                            |
| 只计算答案和过程                     | `computeAddition`、`computeSubtraction`、`computeMultiplication`、`computeDivision`、`computeShortDivision` 或 `computeCompositeArithmetic` |
| 根据数值生成标准竖式                 | `compute*` → `create*MacroSource` → `compileMacro` → `renderDomGrid` / `renderSvgGrid` / `renderSvgString`                                  |
| 让用户继续编辑竖式                   | 保留 `create*MacroSource` 返回的源码，修改后再次调用 `compileMacro`                                                                         |
| 逐步展示计算过程                     | 读取 `computation.calculationSteps`，用其长度或前缀作为 `visibleStepCount`，每次生成新的宏源码和 `GridScene`                                |
| 按书写顺序组合加、减、乘             | `computeCompositeArithmetic` → `createCompositeArithmeticMacroSource` → `compileMacro`                                                      |
| 用户已经提供宏源码                   | `parseMacro` / `formatMacro` / `createMacroAstInspection` → `compileMacro`                                                                  |
| 做 OCR、文本比对或无障碍摘要         | `compileMacro` → `extractVisibleTextRows`                                                                                                   |
| 测量网格或图元                       | `resolveGridMetrics`、`getGridPositionRect`、`getGridElementRect`                                                                           |

支持的运算包括：

- 加法：进位和逐列求和过程；
- 减法：小数位对齐、借位过程、负数结果和逐列差值；
- 乘法：部分积、进位和逐步展示；
- 长除法：试商、部分被除数、乘积、减法线和余数；
- 短除法：质因数分解、公因数/公倍数以及 2–36 进制转换。
- 组合运算：按书写顺序串联加、减、乘；每一步保留对应单项竖式与播放过程。

### 组合加、减、乘竖式

组合表达式以书写顺序执行，不采用通常的乘法优先级。所有步骤会连续编排为**同一份**可编辑宏源码与同一个 `GridScene`；上一步结果直接复用为下一步第一操作数，不重复抄写。组合计算器会将每个单项的 `calculationSteps` 和后续操作数引入快照扁平返回，播放时仅投影该前缀。组合乘法会自动关闭十倍数快捷计算，并保留表达式中操作数的上下顺序。减法借位默认隐藏；需要教学标记时传入 `showBorrowSteps: true`。

```ts
import {
  compileMacro,
  computeCompositeArithmetic,
  createCompositeArithmeticMacroSource,
  getCompositeArithmeticStepCount,
} from '@u1in/shushi-core'

const computation = computeCompositeArithmetic('125 + 75 - 20 × 3')
const source = createCompositeArithmeticMacroSource(computation, {
  visibleStepCount: 4,
})
const scene = compileMacro(source)

console.log(computation.resultDigits) // '540'
console.log(getCompositeArithmeticStepCount(computation))
```

中间结果需要继续参与下一步时必须为非负数；最后一步减法可以得到负数。这保证每段仍严格使用既有的小学竖式规则。

所有运算自动生成的宏不包含样式 `KV`；编译器依据宏类型自动应用 `colorTheme`。场景不再包含计算器生成的运算专属样式 token，依赖这些 token 的调用方需要迁移。

所有计算器页面的“复制宏命令”统一调用 `minifyMacroForCopy` API 生成最简形式：移除网页专属无障碍标签和页面语义样式，保留会影响当前可见网格的非默认设置；布局可以完全推导时导出内容不含 `KV`，可直接粘贴到宏调试的宏源码框继续编辑。

## 宏源码与 `GridScene`

如果输入不是数值，而是希望自己控制行列、对齐、文字和线条，可以直接编写宏源码：

```ts
import { compileMacro } from '@u1in/shushi-core'

const source = '3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;'
const scene = compileMacro(source)
```

`compileMacro` 只负责解析和编译，不计算加法，也不创建 DOM 或 SVG。返回的 `GridScene` 是计算/布局与渲染之间的稳定数据契约。

`autoColor` 默认使用内置的 JavaScript 主题；需要切换颜色时，在 `compileMacro(source, { colorTheme })`、`shushi(expression, { colorTheme })` 或 `shushiCore(request)` 中传入 `AutoColorTheme` 配置对象。`colorTheme` 与 `fontFamily` 都在宏编译阶段写入同一份 `GridScene`：前者决定语义颜色，后者决定场景默认字体；DOM、SVG 和 SVG 字符串渲染器只读取场景，不另设主题参数。这样同一场景不会受到外层 CSS 继承或覆盖的影响。

## 从计算到渲染

项目支持三类面向应用的入口：`shushi(expression, options)` 表达式入口（先解析为请求，再调用 `shushiCore(request)`）、直接调用 `shushiCore(request)` 的结构化入口，以及直接提供宏源码；此外还可分层调用 `compute*` 和布局 API。需要计算的入口先得到 `Computation` 和可编辑宏源码，直接宏输入则跳过计算与布局；所有路径都经过宏解析器与 AST 编译器汇聚到 `GridScene`，再由应用选择 DOM/CSS、SVG 或 SVG 字符串输出。下面的流程图展示了从输入到渲染的完整链路：

```mermaid
flowchart TB
  subgraph inputs["入口层 · 多种输入方式"]
    direction LR
    expression["表达式 API<br/>shushi(expression, options)"] --> expressionParser["表达式解析器<br/>ShushiRequest"]
    request["结构化请求<br/>shushiCore(request)"]
    compute["分层计算器 API<br/>compute*"]
    macro["宏源码输入<br/>人工编辑或外部生成"]
  end
  subgraph calculation["计算与布局层 · 产生可编辑宏源码"]
    direction LR
    portal["shushiCore<br/>统一门户编排"] --> computation["Computation<br/>运算过程数据"]
    computation --> layout["布局器<br/>create*MacroSource"] --> source["计算器生成的<br/>宏源码"]
  end
  subgraph macroPipeline["宏解析与 AST 层 · 统一编译入口"]
    direction LR
    compiler["源码编译入口<br/>compileMacro"] --> macroParser["宏解析器<br/>parseMacro → Macro AST"] --> astCompiler["AST 编译器<br/>compileMacroAst"] --> scene["GridScene<br/>统一场景契约"]
    inspection["AST 检查与回溯<br/>createMacroAstInspection"]
  end
  subgraph rendering["场景与渲染层 · 同一份 GridScene"]
    direction LR
    dom["DOM/CSS<br/>renderDomGrid"] --> page["网页交互与播放"]
    svg["SVG DOM<br/>renderSvgGrid"] --> page
    svgString["SVG 字符串<br/>renderSvgString"] --> output["SSR、导出与截图"]
  end
  expressionParser --> portal
  request --> portal
  compute --> computation
  source --> compiler
  macro --> compiler
  macroParser -.-> inspection
  inspection -.-> scene
  scene --> dom
  scene --> svg
  scene --> svgString
```

`shushi` 只负责把表达式解析为 `ShushiRequest`，随后调用 `shushiCore`；`shushiCore` 是统一门户，会把 `computation`、`source`、`scene`、`rendered` 和 `inspection` 一并返回。宏源码入口则显式经过 `parseMacro → compileMacroAst`，`createMacroAstInspection` 额外维护 AST 节点与 `GridScene` 图元的回溯关系，支持点击检查和局部文字编辑。分层 API 适合逐层控制，宏 API 适合直接编辑网格；应用不需要为 DOM、SVG 和 SVG 字符串各维护一套运算或坐标逻辑。

## 浏览器、SSR 与 CSS

- `compute*`、`create*MacroSource`、`parseMacro`、`compileMacro`、`extractVisibleTextRows` 等纯数据 API 可在 Node.js 或 SSR 中使用。
- `renderDomGrid` 和 `renderSvgGrid` 应在浏览器环境中调用；SSR 或 Node.js 脚本请使用不依赖 DOM 的 `renderSvgString`。
- 浏览器默认只需导入 `@u1in/shushi-core/renderer.css`，它内置 STIX Two Math，也是 `shushi`、`shushiCore` 与 `compileMacro` 的默认场景字体。要改用其他字体时，导入不含内置字体的 `@u1in/shushi-core/renderer-without-font.css`，再导入自己的 `@font-face` 或对应的 `fonts/cmu-serif.css`、`fonts/noto-sans-math.css`；`fonts.css` 仍可用于一次注册全部内置字体。
- DOM 和 SVG 都消费同一个 `GridScene`，不要在渲染器中重新判断进位、借位、部分积、商或余数。

## 常用示例

### 切换 DOM 与 SVG

```ts
import { compileMacro, renderDomGrid, renderSvgGrid } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const source = '3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;'
const scene = compileMacro(source, { fontFamily: 'STIX Two Math' })
const domStage = renderDomGrid(scene)
const svgStage = renderSvgGrid(scene)
```

DOM 适合交互页面、元素回查和播放控制；SVG 适合导出、截图和缩放展示。

### SSR 输出 SVG 字符串

`renderSvgString` 不创建 DOM，适合在 Node.js、SSR 和构建脚本中直接生成 SVG 字符串：

```ts
import { compileMacro, renderSvgString } from '@u1in/shushi-core'

const scene = compileMacro('3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;')
const svg = renderSvgString(scene, { embedFont: true })
```

`renderSvgGrid` 与 `renderSvgString` 共享同一棵无 DOM SVG 渲染树，因此相同 `GridScene` 的几何、图层、属性和图元顺序一致。SVG 图元会内联颜色、字号、字重、线宽、线帽、删除线和辅助网格等最终视觉属性，导出的 `.svg` 或 Base64 `img` 不需要外部 `renderer.css`。`embedFont` 默认为 `false`；设为 `true` 时会把场景实际使用的内置字体以 Base64 `@font-face` 嵌入 SVG，默认只嵌入竖式字符子集；场景出现子集之外的文字时自动回退完整字体，也可以传入 `fontSubset: 'full'` 强制使用完整字体。自定义字体不由该开关打包，仍需由宿主提供字体资源。

### 获取视觉文本行

```ts
import { compileMacro, extractVisibleTextRows } from '@u1in/shushi-core'

const scene = compileMacro('3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;')
const rows = extractVisibleTextRows(scene)

console.log(rows)
// ['356', '+278', '11', '634']
```

### 处理超大整数

数值运算优先传入字符串，避免 JavaScript `number` 的精度损失：

```ts
const computation = computeAddition('12345678901234567890', '10')
```

长除法的参数顺序是 `computeDivision(divisor, dividend)`，两个参数均可为非负十进制数，除数不能为 `0`。实现先将除数与被除数逐帧同步右移，直到除数成为整数；被除数小数位不足时在右侧补零，之后才进入逐位试商。整数部分未除尽时默认展开最多十位商小数。传入非负整数 `maxDecimalDigits` 可覆盖补零展开的上限；传入 `0` 时不追加小数位，整数输入计算到个位后直接返回余数，未除尽时保留截断小数与当前余数。短除法进制转换的目标进制范围是 `2` 到 `36`。

## 反馈与贡献

欢迎通过 [GitHub Issues](https://github.com/u1in/shushi/issues) 反馈 Bug、提出功能建议或补充使用场景。提交问题时请尽量附上：

- 可复现的输入数据或宏源码；
- 预期结果与实际结果；
- 使用的 Node.js、浏览器和包版本；
- 最小复现步骤或示例项目。

提交代码前，请确保计算规则、宏语法、布局契约或渲染行为的变更同步更新对应文档与测试，并运行：

```bash
npm run format
npm run lint
npm run quality:check
npm run typecheck
npm run test
npm run build
```

提交说明使用 Conventional Commits 格式：`<type>(<scope>): <中文说明>`，例如：

```text
fix(renderers): 修复 SVG 竖式线条显示
```
