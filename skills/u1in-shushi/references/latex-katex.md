# LaTeX 与 KaTeX 出口参考

`@u1in/shushi-core` 提供网页与 Node.js 出口；`.tex` 文档使用独立的原生宏包 `shushi.sty`，KaTeX 公式使用核心包导出的 `createKatexMacros()`。两者共享 `\Shushi` 与 `\ShushiMacro` 两个命令名，但支持范围与限制不同。

## 1. 原生 LaTeX（shushi.sty）

### 环境与安装

- LaTeX 2022-06-01 或更新版本，依赖 PGF/TikZ 与 xint；支持 pdfLaTeX、XeLaTeX、LuaLaTeX。
- 从[原生 LaTeX 下载页](https://u1in.github.io/shushi/doc/latex.html)获取 ZIP，将 `shushi.sty` 放到主 `.tex` 文件旁，或上传到 Overleaf 项目。
- 导言区加载 `\usepackage{shushi}`；压缩包内 `example.tex` 可用 `xelatex example.tex`（或 `pdflatex`、`lualatex`）验证。
- 详细说明见[原生 LaTeX 宏包参考](https://u1in.github.io/shushi/doc/reference/latex-package.html)。

### 两个命令

| 命令                  | 输入                                                   |
| --------------------- | ------------------------------------------------------ |
| `\Shushi[选项]{算式}` | 两个非负十进制数的加、减、乘、长除，或正整数质因数分解 |
| `\ShushiMacro{源码}`  | 分号分行、逗号分格、方括号同格标记的最简宏             |

算式可带空格；加减乘除写作 `+`、`-`、`*`、`/`，也接受 `−`、`×`、`÷`、`x`、`X`、`\times`、`\div`。

- 加法保留逐位进位，减法保留连续借位；差为负数时用大数减小数并在差行保留负号。
- 乘法默认省略乘零的部分积行；整数乘法去掉末尾连续零后求部分积，最终补回（如 `1230 × 200` 直接显示 `246000`）。
- 长除法默认省略试商为零的乘积、减法线和中间余数，商里的零和最终余数照常显示（如 `2005 / 5` 的商为 `401`）。
- 质因数分解输入范围 `1` 至 `1000000000`，例如 `\Shushi{|48}`。

**支持边界**：原生包只排版单个四则运算和质因数分解；组合算式、公因数和进制转换属于 KaTeX 与网页/Node.js 入口，不要在 `.tex` 中传入。

### 长除法选项

```latex
\Shushi{17/5}                         % 小数商 3.4，除尽即停止
\Shushi{1/3}                          % 默认最多五位小数
\Shushi[division=remainder]{17/5}     % 整数商 3，余数 2
\Shushi[max-decimal-digits=3]{1/3}    % 这道题的小数上限改为三位
```

`division=decimal` 为默认模式；`max-decimal-digits` 为非负整数，默认 `5`；设为 `0` 或使用 `division=remainder` 时在整数商处停止。选项仅对当前命令生效，多个选项用逗号分隔。小数除数会先与被除数同步右移为整数；余数竖式按等值变换后的数字显示（`3.5/1.2` 的余数模式排成 `35/12`，商 `2`，底行 `11` 对应余数 `1.1`）。

### 最简宏

- 分号分行、逗号分格，最后一个分号可省略；行可换行书写。
- 方括号把数字与标记叠在同一格，例如 `[2,RB(1)]`、`[3,MTD]`、`[9,DOT]`；定位支持九宫格与 `RBL` 边中点。
- `EMP` / `EMPTY` 表示空格；`LN` / `LINE` 在前一内容行下方画线；`BRKT` / `BRACKET` 用独占一格的厂字弯。
- 支持 `STRIKE`、`STRIKEDOT`、`SQ`、`TRI`、`RND`、`TBD`、`BBD`、`LBD`、`RBD`（也可用完整名称）。
- 裸文字居中；带标点或空格的格中文字用双引号，如 `MM("(5, 6)")`。
- 短除法过程行为 `2,DIV,VALUE(60)`，末行为 `VALUE(5)`；一行可有多个 `VALUE` 数值组，各组数字与大写字母数量相同。
- 原生入口只接受分号行最简宏；带 `GRID`、`ROW`、`KV` 或自定义样式的完整宏请在网页宏编辑器中使用。

## 2. KaTeX 宏

### 版本与注册

KaTeX 宏由 `@u1in/shushi-core` 5.3.0 起提供，KaTeX 运行时与 CSS 由宿主应用安装和加载：

```bash
npm install katex @u1in/shushi-core
```

```typescript
import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const macros = createKatexMacros()
const formula = String.raw`x + \Shushi{356+278} = \ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`
const html = katex.renderToString(formula, { macros, displayMode: true })
```

- 浏览器可用 `katex.render(formula, element, { macros, displayMode: true })`；Node.js/SSR 用 `renderToString`，页面展示时仍需加载 KaTeX CSS。
- 已有宏表时合并：`{ ...existingMacros, ...createKatexMacros() }`；使用 auto-render 时也要把宏表传给 KaTeX 选项。
- 细节见[KaTeX 教程](https://u1in.github.io/shushi/doc/katex.html)与[KaTeX 宏命令参考](https://u1in.github.io/shushi/doc/reference/katex-commands.html)。

### 命令、选项与支持范围

`\Shushi[选项]{算式}` 接受 `shushi()` 支持的算式：加、减、乘、长除、组合加减乘、质因数分解、公因数和进制转换（`\Shushi{|48}`、`\Shushi{|12 18}`、`\Shushi{(13)2}`）。长除法选项与原生 LaTeX 语法一致：

```latex
\Shushi{17/5}                         % 小数商 3.4
\Shushi[division=remainder]{17/5}     % 整数商 3，余数 2
\Shushi[max-decimal-digits=3]{1/3}    % 小数位上限三位
```

`\ShushiMacro{源码}` 接受网格宏源码，例如分号行最简宏，也可使用完整版网格宏。公式中可与其他数学公式混排。

### 转义与兼容性

- 宏参数中的 TeX 保留字符按 TeX 规则转义，例如 `\ShushiMacro{MM("a\#1 \& \%");}`；JavaScript 中用 `String.raw` 保留反斜杠。
- 无效算式、宏源码或选项会抛出错误。
- 竖式字号和字体随公式环境；厂字弯和斜删除线用短线段近似；可继续使用 KaTeX 默认的 `trust: false`。
- KaTeX 宏的取参接口由 KaTeX 提供，升级 KaTeX 后应复验宏。
