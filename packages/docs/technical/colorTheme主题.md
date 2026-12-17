---
title: colorTheme 颜色主题
---

# `colorTheme` 颜色主题

`colorTheme` 用来启用自动配色，并统一设置竖式中的数字、进位、借位、运算符、小数点、删除线和线条颜色。宏中显式写有 `KV(autoColor, false)` 时，传入主题也保持原样式。

主题在编译阶段写入 `GridScene`。因此 DOM、SVG 和 SVG 字符串渲染使用同一份颜色配置，不会受到外层容器 CSS 继承或覆盖的影响。渲染器仍需要导入公共样式来获得布局、字体和基础图元样式，但颜色主题始终通过 JavaScript 配置。

## 定义主题

```typescript
import type { AutoColorTheme } from '@u1in/shushi-core'

const colorTheme: AutoColorTheme = {
  text: '#243b64',
  carry: '#0f766e',
  borrow: '#8b5cf6',
  operator: '#be123c',
  decimal: '#c026d3',
  strike: '#949494',
  rule: { color: '#334155', thickness: 2 },
  bracketRule: { color: '#2563eb', thickness: 2 },
}
```

八个字段的作用如下：

- `text`：普通数字和未分类文字。
- `carry`：`RB` 生成的进位提示。
- `borrow`：`MT` / `MTD` 生成的借位提示。
- `operator`：加、减、乘、除运算符。
- `decimal`：`DOT` 和小数点。
- `strike`：`STRIKE` 与 `STRIKEDOT` 的删除线，例如除法等值变换标记。
- `rule`：普通横线、边框和短除法分割线。
- `bracketRule`：除法厂字弯和厂字横。

文字颜色可以使用任意 CSS 颜色值；`rule` 和 `bracketRule` 还可以分别设置线条颜色与 `thickness`。

## 在 API 中使用

### `shushi`

表达式入口适合直接处理用户输入的算式：

```typescript
import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const result = shushi('10230 ÷ 25', {
  colorTheme,
  renderMode: 'svg-string',
})
```

### `shushiCore`

结构化入口适合需要明确指定运算类型和参数的场景：

```typescript
import { shushiCore } from '@u1in/shushi-core'

const result = shushiCore({
  operation: 'division',
  divisor: '25',
  dividend: '10230',
  colorTheme,
})
```

### `compileMacro`

宏源码入口适合直接编译可编辑的宏：

```typescript
import { compileMacro } from '@u1in/shushi-core'

const scene = compileMacro('GRID(ROW(MM(3), MM(+), MM(5)), LINE, ROW(MM(8)))', { colorTheme })
```

`compileMacroAst` 和 `createMacroAstInspection` 也接受相同的编译选项。直接使用 `renderDomGrid`、`renderSvgGrid` 或 `renderSvgString` 时，传入已经包含主题的 `scene` 即可。

## 默认主题与精细控制

宏中写 `KV(autoColor, true)` 且省略 `colorTheme` 时使用 `AUTO_COLOR_THEME` 内置主题。普通数字采用石墨灰，进位、借位、运算符和小数点各用一种颜色区分。文字色在白底上的对比度不低于 6:1，线条色不低于 3:1。其他背景应按实际使用场景检查对比度。需要保持旧配色的调用方可以通过 `colorTheme` 显式传入原来的颜色。

| 字段          | 用途       | 默认颜色       |
| ------------- | ---------- | -------------- |
| `text`        | 石墨灰数字 | `#25282d`      |
| `carry`       | 深蓝进位   | `#285d98`      |
| `borrow`      | 墨绿借位   | `#2f694b`      |
| `operator`    | 暗红运算符 | `#9a4045`      |
| `decimal`     | 梅紫小数点 | `#69355f`      |
| `strike`      | 中灰删除线 | `#6e7379`      |
| `rule`        | 深灰普通线 | `#4c5158`，2px |
| `bracketRule` | 蓝灰厂字   | `#344d62`，2px |

可通过 `AUTO_COLOR_THEME_FALLBACK` 读取内置色值：

```typescript
import { AUTO_COLOR_THEME, AUTO_COLOR_THEME_FALLBACK } from '@u1in/shushi-core'

console.log(AUTO_COLOR_THEME.text)
console.log(AUTO_COLOR_THEME_FALLBACK.rule)
```

未启用自动配色时，宏中的显式 `STYLE` 会生效。需要让宏始终使用原样式时，可以在 `GRID` 上显式关闭配色：

```macro
GRID(KV(autoColor, false), ROW(MM(3)), LINE(STYLE(KV(color, "#243b64"))))
```

关闭 `autoColor` 只影响宏中的自动配色，不会改变计算结果、网格坐标或字体配置。

## 相关 API

- [`shushi`](./api/shushi.md)
- [`shushiCore`](./api/shushiCore.md)
- [`compileMacro`](./api/compileMacro.md)
- [`compileMacroAst`](./api/compileMacroAst.md)
- [`renderDomGrid`](./api/renderDomGrid.md)
- [`renderSvgGrid`](./api/renderSvgGrid.md)
- [`renderSvgString`](./api/renderSvgString.md)
