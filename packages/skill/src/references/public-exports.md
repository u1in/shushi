# 公开导出与选择速查

本文件供选择 API。完整签名和类型见宿主项目安装的 `@u1in/shushi-core` 类型声明。

## 1. 普通入口

```typescript
shushi(expression: string, options?: ShushiExpressionOptions)
shushiCore(request: ShushiRequest<VerticalArithmeticRequest>)
createKatexMacros()
```

KaTeX 宿主将从 `@u1in/shushi-core` 5.3.0 起提供的 `createKatexMacros()` 传给 `macros` 选项。该宏表提供 `\Shushi` 与 `\ShushiMacro`，浏览器需加载 KaTeX CSS。原生 LaTeX 文档使用独立宏包 `shushi.sty`，其 `\Shushi` 与 `\ShushiMacro` 不在 npm 导出中，支持范围与 KaTeX 不同；两者细节见 [LaTeX 与 KaTeX 参考](latex-katex.md)。

优先级固定为：

```text
用户算式字符串 → shushi
已有结构化字段 → shushiCore
需要拆层控制   → compute* / create*MacroSource / compileMacro / render*
```

## 2. 计算器导出

```typescript
computeAddition
computeSubtraction
computeMultiplication
computeDivision
computeShortDivision
computeCompositeArithmetic
getSubtractionStepCount
getMultiplicationStepCount
getDivisionPlaybackStepCount
getCompositeArithmeticStepCount
```

这些 API 只负责计算和过程数据，不返回 DOM、SVG 或像素坐标。

## 3. 布局和宏源码导出

```typescript
createAdditionMacroSource
createSubtractionMacroSource
createMultiplicationMacroSource
createDivisionMacroSource
createShortDivisionMacroSource
createCompositeArithmeticMacroSource
createAdditionGridScene
createSubtractionGridScene
createMultiplicationGridScene
createDivisionGridScene
createShortDivisionGridScene
createCompositeArithmeticGridScene
compileCalculatorMacro
```

优先使用 `create*MacroSource` 获得可编辑源码。`create*GridScene` 是兼容入口，也必须经过统一宏编译链路；不在页面或渲染器中重建布局。

## 4. 宏处理导出

```typescript
parseMacro
formatMacro
completeMacro
unformatMacro
minifyMacro
minifyMacroAst
minifyMacroForCopy
minifyMacroForCopyAst
compileMacro
compileMacroAst
createMacroAstInspection
```

使用边界：

| 需求               | API                                           |
| ------------------ | --------------------------------------------- |
| 解析并检查源码     | `parseMacro`、`compileMacro`                  |
| 只整理空白         | `formatMacro`、`unformatMacro`                |
| 展开完整结构       | `completeMacro`                               |
| 输出最简宏         | `minifyMacro`、`minifyMacroAst`               |
| 复制计算器宏       | `minifyMacroForCopy`、`minifyMacroForCopyAst` |
| 点击图元并修改文字 | `createMacroAstInspection`                    |

## 5. 场景、几何和文本

```typescript
resolveGridMetrics
getGridPositionRect
getGridElementRect
getGridTextAnchor
extractVisibleTextRows
```

这些 API 读取 `GridScene`，不重新解释加法、减法、乘法或除法语义。有面积单元格的文字会按 3×3 九区解析：`LT`…`RB` 分别落在对应区域，`MM` 是主数字中心区，`MTD` 是上中借位区，`RB` 是下右进位区；DOM 和 SVG 共用同一几何结果。

## 6. 渲染器

```typescript
renderDomGrid(scene)
renderSvgGrid(scene)
renderSvgString(scene, { embedFont: true })
```

| 环境             | 选择                                       |
| ---------------- | ------------------------------------------ |
| 浏览器 DOM/CSS   | `renderDomGrid` 或门户 `renderMode: 'div'` |
| 浏览器 SVG       | `renderSvgGrid` 或门户 `renderMode: 'svg'` |
| Node.js/SSR/导出 | `renderSvgString` 或门户默认 `svg-string`  |

浏览器入口可导入 `@u1in/shushi-core/renderer.css` 获取默认 STIX Two Math 字体资源和宿主主题；DOM/SVG 图元自身已带基础视觉属性。自定义字体时使用 `@u1in/shushi-core/renderer-without-font.css` 再导入自己的或对应字体 CSS。纯计算、宏处理和 `renderSvgString` 不需要 DOM，后者输出可直接保存为独立 SVG 或放入 Base64 `img`；传入 `{ embedFont: true }` 可额外嵌入场景使用的内置字体，默认使用竖式字符子集，未知字符自动回退完整字体，也可传 `fontSubset: 'full'`，该选项默认关闭。

## 7. 类型和常量

```typescript
ShushiRenderMode
ShushiRendered
ShushiRenderOptions
ShushiRequest
ShushiExpressionSettings
ShushiExpressionOptions
AutoColorTheme
VerticalArithmeticRequest
AnyVerticalArithmeticResult
AdditionVerticalArithmeticResult
SubtractionVerticalArithmeticResult
MultiplicationVerticalArithmeticResult
DivisionVerticalArithmeticResult
ShortDivisionVerticalArithmeticResult
CompositeVerticalArithmeticResult
```

其他计算、布局、网格、宏和渲染类型也从统一入口导出。需要精确字段时直接查看 TypeScript 类型，不要凭旧文档补字段。

## 8. 不再使用的做法

- 不把底层 `compute*` 作为普通用户算式的默认入口；
- 不为 `shushi` 和 `shushiCore` 维护两套计算或渲染实现；
- 不从宏字符串中手工删除 `KV`；
- 不在渲染器中判断进位、借位、部分积、商或余数；
- 不引用工作区内部路径代替 `@u1in/shushi-core`。
