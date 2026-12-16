# Shushi 原生 LaTeX 宏包

在 `.tex` 文档里输入算式或手写最简宏，编译时生成教学竖式。宏包使用 LaTeX 2022-06-01 或更新版本，依赖 PGF/TikZ 和 xint。

## 安装与试用

从[原生 LaTeX 下载页](https://u1in.github.io/shushi/doc/latex.html)下载 ZIP。把 `shushi.sty` 放到主 `.tex` 文件旁，在导言区用 `\usepackage{shushi}` 加载。使用 pdfLaTeX、XeLaTeX 或 LuaLaTeX 编译。可先试跑压缩包中的示例，也可把示例和宏包上传到同一个 Overleaf 项目。

```sh
xelatex example.tex
```

## 两个命令

```latex
\documentclass{article}
\usepackage{shushi}

\begin{document}
\Shushi{356+278}
\ShushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}

\Shushi{1/3}                      % 默认最多五位小数
\Shushi[division=remainder]{17/5} % 整数商 3，余数 2
\Shushi[max-decimal-digits=3]{1/3}  % 将这一题的精度上限改为三位
\end{document}
```

算式入口支持单个加、减、乘、长除及 `\Shushi{|48}` 质因数分解。默认省略试商为零的过程行和乘零的部分积，整数乘法会简写末尾零。最简宏入口支持分号行、逗号分格和方括号同格标记。详细命令和预览范围见[使用文档](https://u1in.github.io/shushi/doc/latex.html)。

## 版本与发布

版本以 `shushi.sty` 中的 `\ProvidesExplPackage` 为准。仓库内使用 `latex-v0.1.0` 一类的独立发布标签，例如 `latex-v0.2.0` 对应宏包版本 `0.2.0`。日常推送和 PR 生成预览产物，推送对应版本标签后由 CI 发布 ZIP 和示例 PDF。

发布前可在仓库根目录运行 `npm run build:latex`。打包脚本会关闭 shell escape，使用三种 LaTeX 引擎编译示例和回归文件。产物位于 `dist/latex/`。
