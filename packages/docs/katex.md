---
title: 教程：5 分钟在 KaTeX 中渲染第一个竖式
---

# 教程：5 分钟在 KaTeX 中渲染第一个竖式

KaTeX 应用可以使用 `@u1in/shushi-core` 提供的宏，在数学公式中输入算式或网格宏源码。核心包从 5.3.0 开始提供 `createKatexMacros()`；KaTeX 由宿主应用安装和配置。

## 准备环境

```bash
npm install katex @u1in/shushi-core
```

已有 KaTeX 的应用只需安装或更新核心包。

## 第一步：在公式里渲染一道算式

浏览器中引入 KaTeX 的 CSS，把 `createKatexMacros()` 的返回值传给渲染选项：

```typescript
import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const macros = createKatexMacros()
const formula = String.raw`x + \Shushi{356+278} = \ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`
const host = document.querySelector('#result')
if (host) katex.render(formula, host, { macros, displayMode: true })
```

预期：页面出现两个带进位标记的竖式，可与普通公式混排。

Node.js 或 SSR 中改用 `katex.renderToString(formula, { macros, displayMode: true })` 输出 HTML，展示时仍需加载 KaTeX CSS。已有宏表可以用 `{ ...existingMacros, ...createKatexMacros() }` 合并；使用 auto-render 时也要把宏表传给 KaTeX 选项。

## 第二步：只写最简宏

公式中也可以只给宏源码：

```latex
\ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}
```

两个命令、长除法选项、转义和完整输入范围见[KaTeX 宏命令参考](./reference/katex-commands.md)。

## 下一步

- 查全部命令、选项与限制：[KaTeX 宏命令参考](./reference/katex-commands.md)
- 换到 `.tex` 文档或 Overleaf：[原生 LaTeX 教程](./latex.md)
- 需要在网页中控制步骤播放或编辑源码：[操作指南：获取过程数据并播放运算步骤](./guides/step-playback.md) · [常见问题与排查](./guides/troubleshooting.md)
- 理解三个出口的分工：[LaTeX、KaTeX 与 API 为什么并存](./explain/outlets.md)
- 手写或修改宏源码：[宏语言参考](./macro/快速开始.md)
