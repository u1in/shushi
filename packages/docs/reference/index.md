---
title: 参考
---

# 参考

参考区只放事实：命令、选项、参数、返回结构、输入范围和限制。第一次使用请先看[教程总览](../tutorials/index.md)；要完成具体任务请看[操作指南](../guides/index.md)。

## 按用途找 API

完整 API 清单在左侧“参考 · API”的常用 API / 高级 API 分组中，也可以从 [`shushi`](../technical/api/shushi.md) 开始逐层查阅。常见入口：

- **加载算式并得到竖式**：[`shushi`](../technical/api/shushi.md)（表达式入口）、[`shushiCore`](../technical/api/shushiCore.md)（结构化请求入口）
- **手写或修改宏源码**：[`compileMacro`](../technical/api/compileMacro.md)、[`parseMacro`](../technical/api/parseMacro.md)、[`createMacroAstInspection`](../technical/api/createMacroAstInspection.md)
- **输出渲染**：[`GridScene`](../technical/api/GridScene.md)、[`renderDomGrid`](../technical/api/renderDomGrid.md)、[`renderSvgGrid`](../technical/api/renderSvgGrid.md)、[`renderSvgString`](../technical/api/renderSvgString.md)
- **只做计算或定制布局**：[`computeAddition`](../technical/api/computeAddition.md) 等 `compute*`，以及 `create*MacroSource`、`create*GridScene`
- **步骤播放与文本提取**：[`extractVisibleTextRows`](../technical/api/extractVisibleTextRows.md) 与各 `get*StepCount` 函数
- **网格与几何测量**：[`resolveGridMetrics`](../technical/api/resolveGridMetrics.md)、[`getGridPositionRect`](../technical/api/getGridPositionRect.md)、[`getGridElementRect`](../technical/api/getGridElementRect.md)

## KaTeX 宏命令参考

- [KaTeX 宏命令参考](./katex-commands.md)：命令、选项与渲染限制。

## 原生 LaTeX 宏包参考

- [原生 LaTeX 宏包参考](./latex-package.md)：`\shushi`、`\shushiMacro`、输入范围、长除法模式和预览限制。

## 宏语言参考

- [宏命令快速开始](../macro/快速开始.md)：一页扫完所有宏命令和简易写法。
- [基础语法规则](../macro/语法基础.md)：分号分行、逗号分格、裸文字居中、方括号同格。
- [完整版 ↔ 简易版](../macro/完整版与简易版.md)：两套写法的逐层对照与转换。
- [录入示例](../macro/录入示例.md) 与 [注意事项](../macro/注意事项.md)：成品源码和排错清单。

## 图例文档

[加法](../gallery/加法.md) · [减法](../gallery/减法.md) · [乘法](../gallery/乘法.md) · [除法](../gallery/除法.md) · [短除法](../gallery/短除法.md)
