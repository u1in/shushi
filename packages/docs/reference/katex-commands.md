---
title: 参考：KaTeX 宏命令
---

# 参考：KaTeX 宏命令

本页列出 KaTeX 宏的两个命令、输入范围、长除法选项、最简宏限制与渲染边界。第一次接入先看 [KaTeX 教程](../katex.md)；函数签名见 [`createKatexMacros` API](../technical/api/createKatexMacros.md)。

## 两个命令

| 命令                  | 输入                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------- |
| `\Shushi[选项]{算式}` | `shushi()` 支持的算式，包括加、减、乘、长除、组合加减乘、质因数分解、公因数和进制转换 |
| `\ShushiMacro{源码}`  | Shushi 网格宏源码，例如分号行最简形式                                                 |

算式可以带空格。加减乘除分别使用 `+`、`-`、`*`、`/`，也接受 `−`、`×`、`÷`、`x`、`X`、`\times` 和 `\div` 中对应的记号。组合加减乘按书写顺序从左到右计算，长除法单独输入。短除法例如 `\Shushi{|48}`、`\Shushi{|12 18}` 和 `\Shushi{(13)2}`。具体输入边界见 [`shushi` API](../technical/api/shushi.md)。

## 长除法模式

```latex
\Shushi{17/5}                         % 小数商 3.4，除尽即停止
\Shushi{1/3}                          % 默认最多五位小数
\Shushi[division=remainder]{17/5}     % 整数商 3，余数 2
\Shushi[max-decimal-digits=3]{1/3}    % 将这一题的上限改为三位
```

`division=decimal` 是默认模式。`max-decimal-digits` 是非负整数，默认 `5`；设为 `0` 或使用 `division=remainder` 时在整数商处停止。达到小数位数上限时截断并保留余数。选项只对当前命令生效，多个选项用逗号分隔。

小数除数先和被除数同步移位，竖式中的余数按等值变换后的数字显示。例如 `3.5 / 1.2` 的余数模式排成 `35 / 12`，商为 `2`，底行的 `11` 对应原算式的余数 `1.1`。

## 最简宏

```latex
\ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}
```

分号分行、逗号分格，方括号把数字和标记叠在同一格；例如 `[2,RB(1)]` 表示数字 2 和右下角的进位 1。`LN` 表示横线，`EMP` 表示空格。其他命令、定位、符号和短除法数值组见[宏命令快速开始](../macro/快速开始.md)。宏入口也接受完整版网格宏，具体语法以[宏文档](../macro/语法基础.md)为准。

## 转义与错误

公式中的 TeX 保留字符需按 TeX 规则转义，例如 `\ShushiMacro{MM("a\#1 \& \%");}`。在 JavaScript 中可以使用 `String.raw` 保留反斜杠。无效算式、宏源码或选项会抛出错误。

## 渲染与兼容

KaTeX 宏使用核心包计算和编译出的网格，字号和字体随公式环境；厂字弯和斜删除线用短线段近似。宏可与普通公式混排，可以继续使用 KaTeX 默认的 `trust: false`。升级 KaTeX 后应复验宏，因为函数宏的取参接口由 KaTeX 提供。

注册方式、DOM/SSR 调用示例和已有宏表合并方式见 [KaTeX 教程](../katex.md)。如需在 `.tex` 中由 LaTeX 编译器生成竖式，请参阅[原生 LaTeX 宏包参考](./latex-package.md)。

## 相关入口

- [KaTeX 教程](../katex.md)
- [`createKatexMacros` API](../technical/api/createKatexMacros.md)
- [宏语言参考](../macro/快速开始.md)
- [LaTeX、KaTeX 与 API 为什么并存](../explain/outlets.md)
