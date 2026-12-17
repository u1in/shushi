---
title: 解释
---

# 解释

解释页回答“为什么这样设计”。这里不列参数表，而是说明各层的责任边界、数据如何流动，以及不同接入方式为什么并存。需要精确查值时请转到[参考总览](../reference/index.md)。

## 设计说明

- [一条竖式怎样从输入到画面](./architecture.md)：计算、布局、宏编译和渲染为什么拆成不同层，`GridScene` 为什么作为公共边界。
- [LaTeX、KaTeX 与 API 为什么并存](./outlets.md)：原生 LaTeX、KaTeX 宏和网页/Node.js API 各自负责什么，为什么不能互相替代。

## 相关入口

- 按环境跑通第一个竖式：[教程总览](../tutorials/index.md)
- 完成播放、排查等具体任务：[操作指南总览](../guides/index.md)
