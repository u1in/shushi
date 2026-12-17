---
title: 操作指南：常见问题与排查
---

# 操作指南：常见问题与排查

遇到问题时，先确认问题属于安装、入口选择、算式输入、渲染环境、宏源码还是 AST 编辑，再按对应小节排查。

## 选择正确的入口

- 用户给出算式字符串：使用 `shushi(expression, options?)`；
- 已有 `operation`、短除法 `mode` 或其他结构化字段：使用 `shushiCore(request)`；
- 只需要计算过程：使用 `compute*` 系列函数；
- 已有宏源码：使用 `parseMacro`、`compileMacro` 或 `createMacroAstInspection`。

不要把 `compute*`、`create*MacroSource` 和 `render*` 拼成另一套门户实现，除非确实需要逐层控制。

## 算式无法解析

### 长除法

长除法必须单独书写，不能与加减乘混排：

```text
10230 ÷ 25
10230 / 25
```

表达式入口按“被除数 ÷ 除数”读取；`shushiCore` 和 `computeDivision` 则固定使用 `divisor`（除数）在前、`dividend`（被除数）在后。只需要整数商和余数时传入 `calculation.maxDecimalDigits: 0`。

### 短除法

```text
|48        质因数分解
|12 24     自动试除求公因数
(13)2      进制转换
```

短除法只接受非负整数；目标进制范围是 `2` 到 `36`。

### 组合加减乘

组合表达式按书写顺序从左到右执行，不使用通常的乘法优先级。中间结果需要继续参与下一步时必须为非负数，最后一步减法可以得到负数。

## 渲染环境问题

### `document is not defined`

Node.js 或 SSR 中不要使用 `renderMode: 'div'`、`renderMode: 'svg'`、`renderDomGrid` 或 `renderSvgGrid`。改用默认的 `svg-string` 或 `renderSvgString`。

### 页面样式缺失或布局错位

浏览器中请导入核心包样式：

```ts
import '@u1in/shushi-core/renderer.css'
```

并确认传给渲染器的是完整的 `GridScene`，不要把 `computation` 或宏源码直接交给渲染器。

### DOM 没有挂载

`el` 只对 `renderMode: 'div'` 和 `renderMode: 'svg'` 有效；`svg-string` 模式不能传 `el`。确认 `el` 是 DOM 已经建立后的真实 `Element`。

## 宏源码问题

- 整理空白：`formatMacro(source)`；
- 展开完整结构：`completeMacro(source)`；
- 输出最简源码：`minifyMacro(source)`；
- 复制计算器生成的宏：`minifyMacroForCopy(source)`。

这些函数都会先解析源码。源码不完整时应把解析错误反馈给用户，不要用正则删除逗号、分号或括号。计算器生成的新宏源码不包含样式 `KV`，主题由编译器依据宏类型应用。

## AST 编辑问题

`createMacroAstInspection(source)` 返回的 `updateElementText`、`updateElementSymbol` 和 `removeElementStrike` 都是不可变操作。每次编辑后都要使用返回结果中的新 `source` 或新 `scene`，不要继续引用旧结果。

`removeElementStrike` 对 `STRIKE` 直接移除，对 `STRIKEDOT` 回退为 `DOT`。非居中的角标等图元不能通过 `updateElementSymbol` 改成居中符号。

## 最小验证

先确认包已正确安装：

```bash
npm ls @u1in/shushi-core --depth=0
```

再运行一个最小纯数据验证：

```bash
node --input-type=module -e "import { shushi } from '@u1in/shushi-core'; const result = shushi('2 + 3'); if (result.computation.sumDigits !== '5' || result.scene.elements.length === 0) throw new Error('验证失败'); console.log('验证通过')"
```

## 仍然无法解决

请附上可复现的输入或宏源码、预期结果与实际结果、Node.js / 浏览器和包版本，到 [GitHub Issues](https://github.com/u1in/shushi/issues) 反馈。

## 相关参考

- [`shushi`](../technical/api/shushi.md) · [`shushiCore`](../technical/api/shushiCore.md)
- [`compileMacro`](../technical/api/compileMacro.md) · [`createMacroAstInspection`](../technical/api/createMacroAstInspection.md)
- [`renderSvgString`](../technical/api/renderSvgString.md)
- [操作指南：获取过程数据并播放运算步骤](./step-playback.md)
