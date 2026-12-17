# Shushi KaTeX 宏

在 KaTeX 公式里输入算式或手写网格宏，让竖式和普通数学公式一起排版。KaTeX 宏由 `@u1in/shushi-core` 5.3.0 起提供，应用需自行安装 KaTeX。

## 安装与试用

```sh
npm install katex @u1in/shushi-core
```

已有 KaTeX 的应用只需安装或更新核心包。在浏览器中加载 KaTeX 的 CSS，将 `createKatexMacros()` 的返回值传入 KaTeX 的 `macros` 选项：

```typescript
import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const macros = createKatexMacros()
const formula = String.raw`\Shushi{356+278} = \ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`
const host = document.querySelector('#result')
if (host) katex.render(formula, host, { macros, displayMode: true })
```

服务端可以改用 `katex.renderToString(formula, { macros, displayMode: true })`，在浏览器显示生成的 HTML 时仍需加载 KaTeX CSS。

## 两个命令

```latex
\Shushi{356+278}
\ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}

\Shushi{1/3}                       % 默认最多五位小数
\Shushi[division=remainder]{17/5}  % 整数商 3，余数 2
\Shushi[max-decimal-digits=3]{1/3}  % 将这一题的精度上限改为三位
```

算式入口使用 `shushi()` 支持的表达式，包括四则运算、组合加减乘、质因数分解、公因数和进制转换。宏入口使用 Shushi 网格宏源码，支持分号行最简形式。详细输入、转义和渲染范围见 [KaTeX 使用文档](https://u1in.github.io/shushi/doc/katex.html)及 [API 说明](https://u1in.github.io/shushi/doc/technical/api/createKatexMacros.html)。

## 版本与发布

KaTeX 宏随 `@u1in/shushi-core` 一起通过 npm 发布，版本由 Changesets 管理；KaTeX 运行时由宿主提供。升级 KaTeX 后应复验宏，函数宏的取参接口由 KaTeX 提供。
