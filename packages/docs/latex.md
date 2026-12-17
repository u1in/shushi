---
title: 教程：5 分钟在 Overleaf / LaTeX 中排版竖式
---

# 教程：5 分钟在 Overleaf / LaTeX 中排版竖式

Shushi 的原生 LaTeX 宏包正在预览。它使用 LaTeX 2022-06-01 或更新版本，以及 TeX 发行版中的 PGF/TikZ 和 xint；可以使用 pdfLaTeX、XeLaTeX 或 LuaLaTeX 编译。

## 第一步：下载宏包

<LatexDownloads />

解压 ZIP，将 `shushi.sty` 放到主 `.tex` 文件旁边；压缩包内附示例和安装说明。也可以把 `shushi.sty` 与示例一起上传到 Overleaf 项目。

## 第二步：编译最小示例

```latex
\documentclass{article}
\usepackage{shushi}

\begin{document}
\Shushi{356+278}

\ShushiMacro{
  3,5,6;
  +,[2,RB(1)],[7,RB(1)],8;
  LN;
  6,3,4;
}
\end{document}
```

本地将示例和 `shushi.sty` 放在同一目录，运行 `xelatex example.tex`；或直接在 Overleaf 编译。预期生成两个保留进位过程的教学竖式。

原生包在文档编译时用 TeX 完成计算和排版。两个命令、输入范围、长除法选项和最简宏规则见[原生 LaTeX 宏包参考](./reference/latex-package.md)。

## 下一步

- 查全部命令、范围与预览限制：[原生 LaTeX 宏包参考](./reference/latex-package.md)
- 在网页公式中复用同名命令：[KaTeX 教程](./katex.md)
- 手写或修改最简宏：[宏语言参考](./macro/快速开始.md)
- 需要交互页面或过程数据：[网页与 Node.js 教程](./tutorials/web-api.md) · [LaTeX、KaTeX 与 API 为什么并存](./explain/outlets.md)
