# `@u1in/shushi-docs`

这是 `@u1in/shushi` 的框架无关核心文档包。文档内容集中存放在本包，VuePress 只是读取本目录的发布适配层，因此未来可以把 VuePress 替换为 VitePress、Docusaurus 或静态 Markdown 发布器，而不移动规则源文件。

## 文档分工：根 README 与文档站

- **根 README（以及同步维护的 `packages/core/README.md`）是评估入口**：一句话定位、一个最短示例、2–3 条“第一公里”快速开始路径、按任务组织的文档链接、简短的能力场景表和贡献/许可证链接。它不展开完整参数表、计算流水线或全部 API 签名。
- **文档站是长期手册**：承载教程、操作指南、参考和解释的完整内容。一个事实只在文档站或 README 中有一个权威归属，另一处只做一句话概括并链接过去。

## 文档站的 Diátaxis 组织

| 类型     | 回答的问题             | 目录与入口                                                                    |
| -------- | ---------------------- | ----------------------------------------------------------------------------- |
| 教程     | “带我第一次成功”       | `katex.md`、`latex.md`、`tutorials/web-api.md`                                |
| 操作指南 | “我要完成某个具体任务” | `guides/step-playback.md`、`guides/troubleshooting.md`                        |
| 参考     | “精确查某个东西”       | `technical/api/`（API 页面入口）与 `macro/`（宏语言参考）、`gallery/`（图例） |
| 解释     | “为什么这样设计”       | `explain/architecture.md`                                                     |

`technical/calculator/`、`technical/layout/`、`technical/grid/`、`technical/macro/` 和 `technical/workspace/` 是维护者与实现者使用的规则和工程说明，不通过 VuePress 作为用户手册发布；不要把“存在 Markdown”当成“需要出现在文档站导航”。

## 先从这里开始

项目把“怎么算”“怎么排”“怎么画”拆成三层职责：计算器输出运算过程，布局层将过程编排为 `GridScene`，DOM/CSS 与 SVG 渲染器消费同一份场景。宏语言位于排版输入端，用可读源码描述行列、文字和线条。

面向用户的进入顺序：

1. 按环境选择教程：[KaTeX](./katex.md)、[原生 LaTeX](./latex.md) 或 [网页与 Node.js](./tutorials/web-api.md)；
2. 需要完成具体任务时看[操作指南](./guides/step-playback.md)；
3. 精确查 API 或宏命令时进入[API 文档](./technical/README.md)和[宏说明](./macro/README.md)；
4. 想理解设计原因时阅读[解释：一条竖式怎样从输入到画面](./explain/architecture.md)。

## 目录约定

- `katex.md`、`latex.md`：两个文档环境的最短教程，同时保留必要命令说明；
- `tutorials/`：网页与 Node.js 教程；
- `guides/`：面向具体任务的操作指南与排查；
- `explain/`：解释分层、出口分工和设计边界；
- `macro/`：宏语言参考，面向宏语言使用者；
- `technical/`：API 参考及其内部计算、布局、网格和工作区契约；VuePress 只发布其中的 API 参考页面和主题页；
- `gallery/`：图例文档，集中解释竖式元素命名、语义 token 和必要的文字说明；交互演示只是消费这些数据的视图。

`@u1in/shushi-docs-site` 只负责当前的 VuePress 主题、导航和交互组件注册，不是文档内容的权威来源。
