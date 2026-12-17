# `@u1in/shushi-docs`

这是 @u1in/shushi 的框架无关核心文档包。文档内容集中存放在本包，发布框架只是读取本目录的适配层，因此未来可以把 VuePress 替换为 VitePress、Docusaurus 或静态 Markdown 发布器，而不移动规则源文件。

## 先从这里开始

项目把“怎么算”“怎么排”“怎么画”拆成三层职责：计算器输出运算过程，布局层将过程编排为 `GridScene`，DOM/CSS 与 SVG 渲染器消费同一份场景。宏语言位于排版输入端，用可读源码描述行列、文字和线条。

如果你是第一次阅读，建议按“宏说明 → API 文档 → 图例文档”的顺序进入；如果你正在修改实现，直接进入对应运算的计算规则或布局规则即可。

在 `.tex` 里直接使用竖式，请从[原生 LaTeX 宏包](./latex.md)开始。已有 KaTeX 的应用可查看 [KaTeX 使用文档](./katex.md)和 [API 说明](./technical/api/createKatexMacros.md)。

## 目录约定

- `macro/`：宏说明，面向宏语言使用者；
- `technical/`：API 文档及其内部计算、布局、网格和工作区契约；VuePress 只发布其中的 API 参考页面；
- `gallery/`：图例文档，集中解释竖式元素命名、语义 token 和必要的文字说明；交互演示只是消费这些数据的视图。

`@u1in/shushi-docs-site` 只负责当前的 VuePress 主题、导航和交互组件注册，不是文档内容的权威来源。
