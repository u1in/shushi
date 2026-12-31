# 竖式实现工作流

## 1. 需求确认

只确认会改变实现的必要信息：

1. 用户提供的是算式字符串、结构化字段还是宏源码；
2. 目标环境是浏览器 DOM、浏览器 SVG、Node.js/SSR 还是仅数据；
3. 是否需要保存/编辑宏源码、播放步骤、AST 图元交互或文本提取。

信息已经明确时不要重复提问。未指定渲染模式时，默认返回 `svg-string`，不擅自创建 DOM。

### 公式出口

- `.tex` 文档或 Overleaf：使用独立宏包 `shushi.sty`，只支持单个四则运算与 `|n` 质因数分解；`\shushiMacro{...}` 只接收分号行最简宏。不要要求宿主安装 npm 包。
- 网页或 Node.js：使用 `shushi()` 或 `shushiCore()` 输出 DOM/SVG，默认 `svg-string`。

命令、选项、最简宏规则与限制见 [原生 LaTeX 出口参考](latex.md)。

## 2. 入口决策

```text
算式字符串
  └─ shushi(expression, options?)

结构化 operation / 短除 mode / 高级 settings
  └─ shushiCore(request)

只要计算过程
  └─ compute*

需要可编辑宏
  └─ compute* → create*MacroSource → compileMacro

人工宏源码
  └─ compileMacro / createMacroAstInspection(...).scene
```

## 3. 直接显示表达式

```typescript
import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const result = shushi('125 + 75 - 20 × 3', {
  fontFamily: 'STIX Two Math',
  renderMode: 'div',
  el: document.querySelector('#result') ?? undefined,
})
```

需要把小数结果末尾可省略的 `0` 以教学删除线标记时，在同一份 `settings` 中传入 `useMinimalDecimalResult: true`。该选项只改变完整结果行的 `STRIKE` 图元，不改变 `computation` 字符串或 `visibleStepCount` 的步数。

传入 `colorTheme` 可开启自动配色，显式 `KV(autoColor, false)` 优先于主题。`fontFamily` 与启用的主题颜色会在宏编译阶段写入 `GridScene`，渲染器只读取场景。默认 STIX Two Math 已包含在 `renderer.css`；改用其他字体时使用 `renderer-without-font.css` 并导入对应字体 CSS，避免把默认字体一并打进产物。文本单元格按 3×3 九区解析：`MM` 是中心主数字区，`MTD`/`MT(·)` 是上中借位区，`RB` 是下右进位区；不要用 DOM 或 SVG 专属像素偏移重排这些标记。

保留 `result.source` 可供复制或编辑，使用 `result.scene` 做文本、几何或二次渲染分析。

## 4. 结构化控制

```typescript
import { shushiCore } from '@u1in/shushi-core'

const result = shushiCore({
  operation: 'division',
  divisor: '25',
  dividend: '10230',
  // 已有输入小数会先计算完；省略 maxDecimalDigits 后默认最多补零十位。
})
```

结构化请求必须遵守判别联合的字段边界。长除法始终是 `divisor` 在前、`dividend` 在后；用户书写方向只在 `shushi('10230 / 25')` 中处理。

## 5. 只计算或逐层控制

```typescript
import { compileMacro, computeAddition, createAdditionMacroSource, renderSvgString } from '@u1in/shushi-core'

const computation = computeAddition('356', '278')
const source = createAdditionMacroSource(computation)
const scene = compileMacro(source)
const svg = renderSvgString(scene, { embedFont: true })
```

只有在需要单独读取过程、改写布局 settings、保存宏源码或切换渲染器时才展开这条链路。

## 6. 组合竖式与播放

```typescript
import {
  compileMacro,
  computeCompositeArithmetic,
  createCompositeArithmeticMacroSource,
  getCompositeArithmeticStepCount,
} from '@u1in/shushi-core'

const computation = computeCompositeArithmetic('500 + 1 - 237 × 2')
const stepCount = getCompositeArithmeticStepCount(computation)
const source = createCompositeArithmeticMacroSource(computation, {
  visibleStepCount: stepCount,
})
const scene = compileMacro(source)
```

改变 `visibleStepCount` 时，以 `computation.calculationSteps` 的前缀重新生成源码并编译。组合结果的该数组已扁平包含所有单项步骤和操作数引入快照；不要把多个单项布局器的宏字符串手工拼接成组合竖式。

## 7. 宏编辑和 AST 交互

```typescript
import { createMacroAstInspection } from '@u1in/shushi-core'

const inspection = createMacroAstInspection(source, { showGuideGrid: true })
const updated = inspection.updateElementText(elementId, '9')
const square = inspection.updateElementSymbol(elementId, 'SQ')
const withoutStrike = inspection.removeElementStrike('grid-strike-id')
```

把新结果的 `source` 写回编辑器，把新结果的 `scene` 交给渲染器。三个更新方法都返回新对象，不修改旧结果；`updateElementSymbol` 仅替换居中文字或固定符号，`removeElementStrike` 会直接移除 `STRIKE`，并把 `STRIKEDOT` 回退为 `DOT`。

辅助网格由场景选项控制。编写宏时可先用 `3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;` 验证分号分行、逗号分格和方括号同格，再调字体或网格样式。

## 8. 同一场景切换渲染器

```typescript
import { renderDomGrid, renderSvgGrid, renderSvgString } from '@u1in/shushi-core'

const dom = renderDomGrid(scene)
const svg = renderSvgGrid(scene)
const text = renderSvgString(scene)
```

三个渲染器必须消费同一份 `scene`。DOM/SVG 图元会内联基础视觉属性；浏览器入口仍可导入 CSS 以获得默认字体和宿主主题，`renderSvgString(scene, { embedFont: true })` 的结果则连场景使用的内置字体也会打包，可脱离外部 CSS 保存为 `.svg` 或放入 Base64 `img`。开启后默认只嵌入竖式字符子集，未知字符自动回退完整字体，也可传 `fontSubset: 'full'` 强制使用完整字体；`embedFont` 默认关闭，自定义字体仍需由宿主提供。

### 导出宏图片文件

Node.js 使用 `@u1in/shushi-image` 的 `renderMacroImage(source, options)`。双格式 CLI 与 Node.js 接口默认导出 SVG。未指定颜色或样式的文字和线条使用黑色。需要自动配色时在宏中显式设置 `KV(autoColor, true)`。

CLI 将带引号的宏源码作为一个参数传入，例如 `shushi-image --format png "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png`。省略宏参数时从标准输入读取 UTF-8 内容。图片字节写到标准输出。使用 `--config image.json` 可复用包含 `format` 和 `fontFiles` 的配置。显式的命令行参数覆盖对应配置项。示例见[宏图片导出指南](https://u1in.github.io/shushi/doc/guides/macro-image.html)。

## 9. 交付检查

- 是否使用了正确的门户入口；
- 是否按源码参数顺序调用长除法；
- 是否保留并复用了 `source` 和 `scene`；
- 是否避免了渲染器中的运算专属分支；
- 是否根据目标环境选择 `div`、`svg` 或 `svg-string`；
- 选择原生 LaTeX 出口时，是否遵守原生 LaTeX 范围与最简宏限制；
- 是否运行了与宿主改动风险相称的验证命令。

KaTeX 公式：使用 `createKatexMacros()` 创建宏表，传给宿主 KaTeX 的 `macros`；不要把它当成原生 LaTeX 宏包。
