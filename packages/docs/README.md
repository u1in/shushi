# `@u1in/shushi-docs`

这是 `@u1in/shushi` 的框架无关核心文档包。文档内容集中存放在本包，VuePress 只是读取本目录的发布适配层，因此未来可以把 VuePress 替换为 VitePress、Docusaurus 或静态 Markdown 发布器，而不移动规则源文件。

## 文档分工：根 README 与文档站

- **根 README（以及同步维护的 `packages/core/README.md`）是评估入口**：一句话定位、一个最短示例、三条“第一公里”快速开始路径、按任务组织的文档链接、简短的能力场景表和贡献/许可证链接。它不展开完整参数表、计算流水线或全部 API 签名。
- **文档站是长期手册**：承载教程、操作指南、参考和解释的完整内容。一个事实只在文档站或 README 中有一个权威归属，另一处只做一句话概括并链接过去。

## 文档站的 Diátaxis 组织

| 类型     | 回答的问题             | 总览页               | 目录与内容                                                                                                                   |
| -------- | ---------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 教程     | “带我第一次成功”       | `tutorials/index.md` | `katex.md`、`latex.md`、`tutorials/web-api.md`                                                                               |
| 操作指南 | “我要完成某个具体任务” | `guides/index.md`    | `guides/step-playback.md`、`guides/troubleshooting.md`                                                                       |
| 参考     | “精确查某个东西”       | `reference/index.md` | `technical/api/`（API）、`macro/`（宏语言）、`reference/latex-package.md`、`reference/katex-commands.md`、`gallery/`（图例） |
| 解释     | “为什么这样设计”       | `explain/index.md`   | `explain/architecture.md`、`explain/outlets.md`                                                                              |

`technical/calculator/`、`technical/layout/`、`technical/grid/`、`technical/macro/` 和 `technical/workspace/` 是维护者与实现者使用的规则和工程说明，不通过 VuePress 作为用户手册发布；不要把“存在 Markdown”当成“需要出现在文档站导航”。

## 导航与路由约定

- 顶部导航只包含教程、操作指南、参考、解释、更新日志和项目主页；每个分类都先进入自己的总览页。
- 顶部导航承担一级栏目切换；侧边栏只展示当前区域导航，不重复一级栏目。参考区共用同一棵可展开的导航树：`参考 → API 参考 / 宏语言参考 / 图例文档 → 具体页面`，并保留“参考总览”入口；常用/高级 API 与宏语言命令分组默认折叠。
- 已公开 URL 保持稳定：`/katex.html`、`/latex.html`、`/macro/*`、`/technical/api/*`、`/gallery/*`、`/guides/*`、`/explain/*` 不迁移；新增的是分类总览页与新参考页。
- 导航、侧边栏和首页场景入口由 `packages/docs-site/src/navigation.ts` 统一维护，VuePress 配置和首页组件共用同一份数据。
- 教程只保留环境、步骤和预期结果；命令、选项和限制移到参考页，设计原因放在解释页。

## 先从这里开始

项目把“怎么算”“怎么排”“怎么画”拆成三层职责：计算器输出运算过程，布局层将过程编排为 `GridScene`，DOM/CSS 与 SVG 渲染器消费同一份场景。宏语言位于排版输入端，用可读源码描述行列、文字和线条。

面向用户的进入顺序：

1. 按环境选择教程：[教程总览](./tutorials/index.md) → [KaTeX](./katex.md)、[原生 LaTeX](./latex.md) 或 [网页与 Node.js](./tutorials/web-api.md)；
2. 需要完成具体任务时进入[操作指南总览](./guides/index.md)；
3. 精确查 API、命令或宏时进入[参考总览](./reference/index.md)；
4. 想理解设计原因时进入[解释总览](./explain/index.md)。

## 目录约定

- `tutorials/`：教程总览与网页/Node.js 教程；
- `katex.md`、`latex.md`：保留原 URL 的 KaTeX / 原生 LaTeX 教程；
- `guides/`：操作指南总览、步骤播放与排查；
- `explain/`：解释总览、分层数据流与三个出口的分工；
- `reference/`：参考总览、原生 LaTeX 宏包参考与 KaTeX 宏命令参考；
- `macro/`：宏语言参考，面向宏语言使用者；
- `technical/`：API 参考及其内部计算、布局、网格和工作区契约；VuePress 只发布其中的 API 参考页面和主题页；
- `gallery/`：图例文档，集中解释竖式元素命名、语义 token 和必要的文字说明；交互演示只是消费这些数据的视图。

`@u1in/shushi-docs-site` 只负责当前的 VuePress 主题、导航和交互组件注册，不是文档内容的权威来源。
