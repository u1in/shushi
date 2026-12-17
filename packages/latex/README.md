# Shushi 原生 LaTeX 宏包

在 `.tex` 文档里输入算式或手写最简宏，编译时生成教学竖式。宏包使用 LaTeX 2022-06-01 或更新版本，依赖 PGF/TikZ 和 xint。

## 获取与使用

算式使用 `\shushi{356+278}`，手写最简宏使用 `\shushiMacro{...}`。两个命令的首字母均为小写；旧的首字母大写命令已移除，升级时需替换已有文档中的调用。

从[原生 LaTeX 下载页](https://u1in.github.io/shushi/doc/latex.html)下载 ZIP，将 `shushi.sty` 放到主 `.tex` 文件旁，在导言区使用 `\usepackage{shushi}` 加载；可使用 pdfLaTeX、XeLaTeX 或 LuaLaTeX 编译。

- 安装步骤与最小示例：[原生 LaTeX 教程](https://u1in.github.io/shushi/doc/latex.html)
- 命令、输入范围、长除法选项与预览限制：[原生 LaTeX 宏包参考](https://u1in.github.io/shushi/doc/reference/latex-package.html)

## 版本与发布

版本以 `shushi.sty` 中的 `\ProvidesExplPackage` 为准。仓库内使用 `latex-v0.1.0` 一类的独立发布标签，例如 `latex-v0.2.0` 对应宏包版本 `0.2.0`。日常推送和 PR 生成预览产物，推送对应版本标签后由 CI 发布 ZIP、示例 PDF，以及 `shushi.sty` 和 `example.tex` 两个单文件附件。

发布前可在仓库根目录运行 `npm run build:latex`。打包脚本会关闭 shell escape，使用三种 LaTeX 引擎编译示例和回归文件。产物位于 `dist/latex/`，除 ZIP 与示例 PDF 外还包含可直接下载的 `shushi.sty` 与 `example.tex`。
