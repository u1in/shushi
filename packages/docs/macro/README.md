# 宏说明

宏命令文档面向使用者，按“先跑通、再读懂写法、最后查命令”的顺序组织。文档主推**简易写法**（分号分行、逗号分格、裸文字、方括号同格、零参数别名）；完整命令只在需要场景配置或排查结构时出现。它不混入计算器算法或 Vue 应用的工程细节。第一次接入项目请先阅读 [KaTeX 教程](../katex.md)、[原生 LaTeX 教程](../latex.md) 或 [网页与 Node.js 教程](../tutorials/web-api.md)；本目录在文档站中作为“参考”查阅。

## 阅读顺序

1. [宏命令快速开始](./快速开始.md)：一页列全所有宏命令，纯 Markdown，适合先扫一遍再细读。
2. [前言](./入门.md)：用四行源码排出第一道竖式，并看清它展开后的完整写法。
3. [基础语法规则](./语法基础.md)：简易写法的五条规则、引号边界与写法速查。
4. [完整版 ↔ 简易版](./完整版与简易版.md)：两套写法的逐层对照、双向转换步骤，以及只能用完整版的三类需求。
5. [结构宏命令](./basic/GRID.md)：GRID、ROW、CELL、EMPTY、LINE、DIV、VALUE、STYLE、KV。
6. [定位宏命令](./orientation/MM.md)：九宫格定位与右边界文字。
7. [符号与边框](./symbol/DOT.md)：小数点、删除线、厂字弯与单元格边框。
8. [别名宏](./orientation/MTD.md)：MTD、DOT、SQ、TRI、RND 等专用简写。
9. [简易写法细则](./sugar/顶层分号行.md)：分号行、方括号与零参数省略的逐条解析规则。
10. [录入示例](./录入示例.md) 与 [注意事项](./注意事项.md)：成品源码、对照检查清单与排错表。

## 内容与发布的关系

《宏命令快速开始》是直接可读的纯 Markdown 正文；其余 Markdown 只是路由壳，正文数据集中在 `packages/docs/src/macro/`（`guide.ts`、`basic1.ts`~`basic3.ts`、`orientation.ts`、`symbols.ts`、`sugar-syntax.ts`、`practice.ts`），由 `packages/docs-site` 的 `MacroDocCatalog` 组件渲染。改文案要改数据文件；改导航要同时改 `vuepress.config.ts` 的侧边栏与 `MacroDocCatalog.vue` 的 `pageRoutes`；`macro-docs.test.ts` 会校验示例可编译、对照等价与页面链接可达。

[网格宏语言规则](./网格宏语言规则.md)保留为语义边界和编译约束的总览，适合查阅而不是作为第一篇阅读材料。
