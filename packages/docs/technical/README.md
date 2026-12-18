# 技术文档：API 参考与实现契约

这里是 `@u1in/shushi-core` 的公共 API 查阅入口。页面按调用频率分为常用 API 和高级 API，不再提供安装或快速使用教程。第一次使用请先阅读文档站的 [原生 LaTeX 教程](../latex.md) 或 [网页与 Node.js 教程](../tutorials/web-api.md)。

## 主题与渲染外观

- [colorTheme 颜色主题](./colorTheme主题.md)：说明主题切换原理、`AutoColorTheme` 字段和各入口的使用方式。

## KaTeX 接口

- [`createKatexMacros`](./api/createKatexMacros.md)：注册公式命令。
- [`renderKatexGrid`](./api/renderKatexGrid.md)：将已有场景转为 KaTeX 源码。

## API 分类

- [API 参考](./api/)：`technical/api` 平铺并直接链接所有面向用户的公共 API 页面。
- [常用 API](./api/shushi.md)：从统一门户 API、宏源码处理和直接渲染入口开始查阅。
- [高级 API](./api/compileMacroAst.md)：查阅 AST 底层接口、计算器过程、布局源码和网格几何工具。
