# `@u1in/shushi-core` 故障排查

先确认问题属于安装、入口、输入、渲染、宏还是 AST；不要用本地路径、字符串替换或第二套计算逻辑绕过错误。

## 1. 安装与导入

如果旧版 Webpack 报 `Unexpected token` 并定位到宿主依赖中的现代语法，先确认使用的是包含 ES2019 产物的 `@u1in/shushi-core` 版本并重新安装依赖。当前发布包已经将语法降到 ES2019；若宿主仍无法解析，应检查宿主自己的 loader 配置和锁定的包版本。该处理只覆盖 JavaScript 语法，不会补齐旧浏览器运行时 API。

### `npm view` 返回 404

检查包名和 registry：

```bash
npm config get registry
npm view @u1in/shushi-core dist-tags.latest
```

公共包应从可访问的 npm registry 获取。不要把 `@u1in/shushi` 工作区根包当成运行时依赖。

### `ERR_MODULE_NOT_FOUND`

确认命令在宿主项目根目录执行，并检查：

```bash
npm ls @u1in/shushi-core --depth=0
```

保持 ESM `import` 写法，不要为了绕过入口错误改用内部源码路径或 `require`。

## 2. 入口选择错误

- 用户给出算式字符串：使用 `shushi(expression)`；
- 已有 `operation`、短除法 `mode` 或结构化字段：使用 `shushiCore(request)`；
- 只需要计算过程：使用 `compute*`；
- 已有宏源码：使用 `parseMacro`、`compileMacro` 或 `createMacroAstInspection`。

不要把 `compute*`、`create*MacroSource` 和 `render*` 拼成门户的替代实现。

## 3. 算式无法解析

### 连续表达式

加法、减法和乘法接受非负小数；短除法才只接受非负整数。小数减法会自动右补零；播放阶段先按当前可见数位右对齐，数位补齐后小数点对齐。`*`、`x`、`X` 会作为乘号。计算按文本从左到右，不使用乘法优先级。

如果开启 `settings.useMinimalDecimalResult` 后仍在中间播放帧看到删除线，检查是否已经到达布局的完整结果帧；该选项默认关闭，只对加、减、乘的完整小数结果末尾一个 `0` 生成 `STRIKE`，不会修改 `sumText`、`resultText` 或 `productText`。

### 长除法

使用单独的：

```text
10230 ÷ 25
10230 / 25
```

不要写成含有加减乘的混合表达式。表达式入口按“被除数 ÷ 除数”解析；`shushiCore` 和 `computeDivision` 则固定传 `divisor` 在前、`dividend` 在后。小数除数会先右移为整数；被除数的小数位不足时会在右侧补 `0` 后再计算。

若只需要整数商和余数，可传入 `calculation.maxDecimalDigits: 0`；例如 `15 ÷ 4` 会得到商 `3` 和余数 `3`，不会生成小数点。传入正整数时才会继续追加对应上限的小数位。

### 短除法

```text
|48        分解质因数
|12 18     自动试除求公因数
(13)2      进制转换
```

表达式入口的短除法使用 `|数` 或 `|数1 数2`；算法会自动试除。结构化入口对应的 mode 是 `division`、`factorization`、`commonFactor`、`baseConversion`。

## 4. 渲染问题

### `document is not defined`

Node.js/SSR 中不要使用 `renderMode: 'div'` 或 `'svg'`，也不要调用 `renderDomGrid`/`renderSvgGrid`。改用默认的 `svg-string` 或 `renderSvgString`。

### 页面只有文字或布局错位

浏览器入口导入：

```typescript
import '@u1in/shushi-core/renderer.css'
```

确认渲染器接收的是完整的 `GridScene`，不要把 `computation` 或宏源码直接当作渲染器输入。

### DOM 没有挂载

只有 `renderMode: 'div'` 或 `'svg'` 支持 `el`。确认 `el` 是真实的浏览器 `Element`，并且调用发生在 DOM 已建立之后。

## 5. 宏源码问题

- 只整理空白：`formatMacro(source)`；
- 展开完整结构：`completeMacro(source)`；
- 输出最简源码：`minifyMacro(source)`；
- 复制计算器生成的宏：`minifyMacroForCopy(source)`。

这些函数都会先解析源码。源码不完整时应把解析错误反馈给用户，不要用正则删除逗号、分号、`KV` 或括号。

旧版本或人工整理的计算器源码可能包含网页专属 `ariaLabel`、`style` 及短除法线条样式；复制到宏编辑器前应使用 `minifyMacroForCopy`，不要手工裁剪。从 `@u1in/shushi-core` 5.0.0 起，自动生成源码不再包含样式 `KV`，旧短除法宏的线条样式也会被复制 API 移除。

小数长除法的等值变换会逐帧同步右移除数和被除数，并用 `DOT` 显示每帧的当前小数点；旧小数点以 `STRIKEDOT`、被略去的前导零以 `STRIKE` 保留，若被除数位数不足，补零也会单独显示。不要用 `text-decoration`、字符串替换或渲染器坐标逻辑代替这些宏图元。

## 6. AST 编辑问题

```typescript
const inspection = createMacroAstInspection(source)
const updated = inspection.updateElementText(elementId, text)
const square = inspection.updateElementSymbol(elementId, 'SQ')
```

`updateElementText`、`updateElementSymbol` 和 `removeElementStrike` 都是不可变操作。更新后必须替换编辑器中的 `source`，并使用新结果的 `scene`；不能继续引用旧检查结果。`updateElementSymbol` 不能把角标等非居中图元改成居中符号。`removeElementStrike` 对 `STRIKE` 直接移除，对 `STRIKEDOT` 回退为 `DOT`。

用 `inspection.references[elementId]?.literalPath` 判断是否有可编辑文字。线条、厂字弯和小数点没有可编辑文字。如果固定符号 `SQ`、`TRI`、`RND` 没有文字路径，检查宿主的 `@u1in/shushi-core` 版本。npm `4.2.2` 中，这三种符号应在宏源码里替换。

## 7. 组合竖式问题

组合表达式使用 `computeCompositeArithmetic` 或 `shushi('125 + 75 - 20 × 3')`。它按书写顺序计算；中间结果为负数时不能继续组合。播放步骤使用 `visibleStepCount` 重新生成宏源码和场景，不要依次拼接多个单项宏。

## 8. LaTeX 与 KaTeX 问题

### LaTeX 找不到宏包或命令

确认 LaTeX 版本为 2022-06-01 或更新，已安装 PGF/TikZ 与 xint，`shushi.sty` 位于主 `.tex` 文件旁，并在导言区写了 `\usepackage{shushi}`。原生包使用 `pdflatex`、`xelatex` 或 `lualatex` 编译，不要用 KaTeX/网页 API 替代。

### LaTeX 算式或宏报错

- `\Shushi{...}` 只支持两个非负小数的加、减、乘、长除，以及正整数质因数分解 `\Shushi{|48}`；组合算式、公因数和进制转换应改用 KaTeX 或网页/Node.js 入口。
- 选项只接受 `division=decimal|remainder` 和 `max-decimal-digits=非负整数`，多个选项用逗号分隔，写在 `\Shushi[...]{...}` 中。
- `\ShushiMacro{...}` 只接收分号行最简宏；带 `GRID`、`ROW`、`KV` 或自定义样式的完整宏请在网页宏编辑器中使用。
- 范围、默认省略规则和选项见 [LaTeX 与 KaTeX 参考](latex-katex.md)。

### KaTeX 中出现红色 `\Shushi` 或未定义

确认 `@u1in/shushi-core` 版本为 5.3.0 或更高，并把 `createKatexMacros()` 传给 KaTeX 的 `macros` 选项。已有宏表需合并为 `{ ...existingMacros, ...createKatexMacros() }`；使用 auto-render 时也要把同一宏表传入选项。页面没有加载 `katex/dist/katex.min.css` 时，`renderToString` 生成的 HTML 也缺少公式样式。

### KaTeX 宏参数或转义报错

选项写在方括号中，例如 `\Shushi[division=remainder]{17/5}`、`\Shushi[max-decimal-digits=3]{1/3}`；`\ShushiMacro{...}` 用花括号包住源码。宏参数中的 TeX 保留字符要转义，例如 `\ShushiMacro{MM("a\#1 \& \%");}`，JavaScript 中用 `String.raw`。手写网格宏可接受完整版，但源码不完整或选项无效时会抛出错误；升级 KaTeX 后应复验宏。

## 9. 最后检查

```bash
npm ls @u1in/shushi-core --depth=0
```

然后运行一个最小纯数据验证：

```bash
node --input-type=module -e "import { shushi } from '@u1in/shushi-core'; const result = shushi('2 + 3'); if (result.computation.sumDigits !== '5' || result.scene.elements.length === 0) throw new Error('验证失败'); console.log('验证通过')"
```
