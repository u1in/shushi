---
title: 解释：LaTeX、KaTeX 与 API 为什么并存
---

# LaTeX、KaTeX 与 API 为什么并存

Shushi 同时提供原生 LaTeX 宏包、KaTeX 宏和网页/Node.js API 三个出口。它们不是三套互相替代的产品，而是面向不同使用环境共享同一套竖式规则和测试基线。要理解共同的计算、布局与场景分层，先看[一条竖式怎样从输入到画面](./architecture.md)。

## 三个出口各自负责什么

| 出口               | 适用环境                               | 负责的内容                                                          |
| ------------------ | -------------------------------------- | ------------------------------------------------------------------- |
| 原生 LaTeX 宏包    | `.tex` 文档、Overleaf、本地 TeX 发行版 | 在 TeX 编译过程中直接完成计算与排版，适合论文、讲义和题库等文档场景 |
| KaTeX 宏           | 网页或 SSR 中已有的 KaTeX 公式环境     | 通过 `createKatexMacros()` 提供宏表，让竖式与普通公式一起排版       |
| 网页与 Node.js API | 需要交互、播放、导出或二次开发的应用   | 返回过程数据、可编辑宏源码、`GridScene`、渲染结果和 AST 检查器      |

## 为什么不能只留一个出口

**原生 LaTeX 宏包**融入现有 TeX 文档最自然，但依赖 TeX 环境、完整编译器和宏包安装，不适合在浏览器里即时更新或逐帧播放。

**KaTeX 宏**能在网页公式中直接渲染，但受公式环境和 KaTeX 宏能力约束：字号和字体随公式环境变化，部分线条和符号用短线段近似，复杂交互或过程数据也不由 KaTeX 负责。

**网页与 Node.js API** 暴露完整的 `computation`、`source`、`scene`、`rendered` 和 `inspection`，可以控制 DOM、SVG 或 SSR 输出，支持步骤播放、宏源码编辑和 AST 回溯；它无法替代 LaTeX 在文档排版中的原生集成，也不是在 `.tex` 正文里输入一行命令就完成排版的方式。

## 同一套规则，不同的接入方式

三个出口共享同一套竖式规则和测试基线，差别在接入环境：

- 只需要在文档或公式中显示竖式时，选[原生 LaTeX](../latex.md) 或 [KaTeX](../katex.md)；
- 需要网页交互、步骤播放、过程数据或自定义渲染时，选[网页与 Node.js API](../tutorials/web-api.md)；
- 三个出口的命令、选项与限制分别在[原生 LaTeX 宏包参考](../reference/latex-package.md)和[KaTeX 宏命令参考](../reference/katex-commands.md)，API 参数从[参考总览](../reference/index.md)进入。

## 继续阅读

- [一条竖式怎样从输入到画面](./architecture.md)
- [教程总览](../tutorials/index.md)
- [操作指南：获取过程数据并播放运算步骤](../guides/step-playback.md)
