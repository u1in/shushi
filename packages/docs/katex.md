---
title: 教程：5 分钟在 KaTeX 中渲染第一个竖式
---

# 教程：5 分钟在 KaTeX 中渲染第一个竖式

KaTeX 应用可以使用 `@u1in/shushi-core` 提供的宏，在数学公式中输入算式或网格宏源码。核心包从 5.3.0 开始提供 `createKatexMacros()`；KaTeX 由宿主应用安装和配置。

本页先带你跑通一次渲染，再说明两个命令、长除法模式和最简宏语法；参数与边界以 [`createKatexMacros` API](./technical/api/createKatexMacros.md) 为准。

## 安装与注册

```bash
npm install katex @u1in/shushi-core
```

已有 KaTeX 的应用只需安装或更新核心包。浏览器中引入 KaTeX 的 CSS，把宏表传入渲染选项：

```typescript
import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const macros = createKatexMacros()
const formula = String.raw`x + \Shushi{356+278} = \ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`
const host = document.querySelector('#result')
if (host) katex.render(formula, host, { macros, displayMode: true })
```

在 Node.js 或 SSR 中可使用 `katex.renderToString(formula, { macros, displayMode: true })` 输出 HTML，展示时仍需加载 KaTeX CSS。已有宏表可以用 `{ ...existingMacros, ...createKatexMacros() }` 合并；同名键以后者为准。使用 auto-render 时也需将宏表传给其 KaTeX 选项。

## 两个入口

| 命令                  | 输入                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------- |
| `\Shushi[选项]{算式}` | `shushi()` 支持的算式，包括加、减、乘、长除、组合加减乘、质因数分解、公因数和进制转换 |
| `\ShushiMacro{源码}`  | Shushi 网格宏源码，例如分号行最简形式                                                 |

算式可以带空格。加减乘除分别使用 `+`、`-`、`*`、`/`，也接受 `−`、`×`、`÷`、`x`、`X`、`\times` 和 `\div` 中对应的记号。组合加减乘按书写顺序从左到右计算，长除法单独输入。短除法例如 `\Shushi{|48}`、`\Shushi{|12 18}` 和 `\Shushi{(13)2}`。具体输入边界见 [`shushi` API](./technical/api/shushi.md)。

## 长除法模式

```latex
\Shushi{17/5}                         % 小数商 3.4，除尽即停止
\Shushi{1/3}                          % 默认最多五位小数
\Shushi[division=remainder]{17/5}      % 整数商 3，余数 2
\Shushi[max-decimal-digits=3]{1/3}     % 将这一题的上限改为三位
```

`division=decimal` 是默认模式。`max-decimal-digits` 是非负整数，默认 `5`；设为 `0` 或使用 `division=remainder` 时在整数商处停止。达到小数位数上限时截断并保留余数。选项只对当前命令生效，多个选项用逗号分隔。

小数除数先和被除数同步移位，竖式中的余数按等值变换后的数字显示。例如 `3.5 / 1.2` 的余数模式排成 `35 / 12`，商为 `2`，底行的 `11` 对应原算式的余数 `1.1`。

## 最简宏

```latex
\ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}
```

分号分行、逗号分格，方括号把数字和标记叠在同一格；例如 `[2,RB(1)]` 表示数字 2 和右下角的进位 1。`LN` 表示横线，`EMP` 表示空格。其他命令、定位、符号和短除法数值组见[宏命令快速开始](./macro/快速开始.md)。宏入口也接受完整版网格宏，具体语法以[宏文档](./macro/语法基础.md)为准。

公式中的 TeX 保留字符需按 TeX 规则转义，例如 `\ShushiMacro{MM("a\#1 \& \%");}`。在 JavaScript 中可以使用 `String.raw` 保留反斜杠。无效算式、宏源码或选项会抛出错误。

## 渲染与试用

KaTeX 宏使用核心包计算和编译出的网格，字号和字体随公式环境；厂字弯和斜删除线用短线段近似。宏可与普通公式混排，可以继续使用 KaTeX 默认的 `trust: false`。升级 KaTeX 后应复验宏，因为函数宏的取参接口由 KaTeX 提供。

按上面的安装与注册示例，在页面中准备 `<div id="result"></div>` 后运行即可看到两个竖式。完整签名和选项见 [`createKatexMacros` API](./technical/api/createKatexMacros.md)。如需在 `.tex` 中由 LaTeX 编译器生成竖式，请参阅[原生 LaTeX 教程](./latex.md)。

## 下一步

- 需要在网页中控制步骤播放或编辑源码：[操作指南：获取过程数据并播放运算步骤](./guides/step-playback.md) · [操作指南：常见问题与排查](./guides/troubleshooting.md)
- 理解两个文档出口与网页 API 的分工：[解释：一条竖式怎样从输入到画面](./explain/architecture.md)
- 手写或修改宏源码：[宏语言参考](./macro/快速开始.md)
