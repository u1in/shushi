# AGENTS.md

## 作用域与基本原则

本文件是仓库根目录下所有代码 Agent 的项目级工作规范，适用于整个工作区。用户在当前任务中提出的明确要求优先于本文件；本文件用于补充项目结构、职责边界、文档同步、验证和交付约定。

- 开始修改前先查看 `git status`，保留用户已有改动，不覆盖、回滚或删除无关文件。
- 任务只需要诊断、解释或审查时，不要擅自实现修改、提交代码或执行外部发布。
- 任务明确要求修改时，保持改动范围与用户目标一致，并在交付前完成与风险相称的验证。
- 规范必须与宿主环境无关：不要假设 WSL、Windows、特定 shell、Node.js 版本管理器或用户目录。运行命令时优先使用仓库已有的 npm 脚本和项目当前使用的包管理器。
- 不要把密钥、令牌、机器路径、个人账号信息或其他本机配置写入源码、文档、测试和提交记录。
- 面向 Agent 的安装与使用说明统一维护在 [u1in-shushi Skill](./packages/skill/src/SKILL.md)。每次项目内容更新时，检查变更是否影响 Skill 的指引。涉及安装、API、宏语法、渲染、示例或使用流程时，同步入口和对应参考资料，并在本地构建和校验。根目录 `skills/` 存放本地构建产物。推送 `main` 后，GitHub Actions 从该次源码提交运行 Loom 并更新 `skill-release`。

## 项目概览

这是一个基于 Vite、Vue、Vue Router 与 Tailwind CSS 的 TypeScript 多包工作区，根包名为 `@u1in/shushi`。项目通过 `shushi(expression, options)` 和 `shushiCore(request)` 两个门户提供加法、减法、乘法、长除法、短除法、组合表达式、可编辑宏源码、统一 `GridScene` 场景以及 DOM/SVG 渲染。

- `@u1in/shushi`：工作区根包，私有，仅用于组织多包项目。
- `@u1in/shushi-core`：面向 npm 使用者的唯一公开入口，提供字符串表达式门户 `shushi`、结构化请求门户 `shushiCore`，并汇总计算、布局、宏编译、网格工具和渲染器。
- `packages/docs/`：框架无关的唯一文档内容源。
- `packages/docs-site/`：VuePress 发布适配层、主题配置、导航以及宏文档展示组件，不是规则文档的权威来源。
- `packages/web/`：Vite 首页演示应用和计算器页面。
- `packages/skill/`：维护 `u1in-shushi` Skill，并通过 Loom 构建 `skill-release` 分支的发布产物。

## 项目术语约定

- “项目主页”特指 `packages/web/` 子包运行的网页，包括首页演示应用和计算器页面。
- “技术文档”特指 `packages/docs-site/` 中运行的 VuePress 文档项目；其内容来源仍以 `packages/docs/` 为准。

## 文档入口与事实来源

修改实现或文档前，先按任务进入对应的集中式文档源：

- [文档总览](./packages/docs/README.md)：文档分类、导航约定和职责边界。
- [教程总览](./packages/docs/tutorials/index.md)：原生 LaTeX 与网页/Node.js 两条首次接入教程。
- [操作指南总览](./packages/docs/guides/index.md)：过程播放、自定义显示与常见问题排查。
- [参考总览](./packages/docs/reference/index.md)：API 入口、宏语言、文档出口的命令参考与图例；含 [原生 LaTeX 宏包参考](./packages/docs/reference/latex-package.md)。
- [解释总览](./packages/docs/explain/index.md)：[一条竖式怎样从输入到画面](./packages/docs/explain/architecture.md)与[LaTeX 与 API 为什么并存](./packages/docs/explain/outlets.md)。
- [技术文档总览](./packages/docs/technical/README.md)：计算、布局、网格和 API 的技术入口。
- [计算规则索引](./packages/docs/technical/calculator/README.md)：五种运算的计算规则。
- [布局规则索引](./packages/docs/technical/layout/README.md)：五种运算的竖式排版规则。
- [网格架构](./packages/docs/technical/grid/网格架构.md)：轨道、单元格、图元、对齐和渲染契约。
- [宏文档包说明](./packages/docs/technical/macro/网格宏文档包.md)：宏文档源、运行组件和发布适配层的关系。
- [工作区说明](./packages/docs/technical/workspace/前端应用与工作区说明.md)：包边界、数据流和验证流程。
- [宏说明总览](./packages/docs/macro/README.md)：宏语言的入门、命令、语法糖和排错入口。
- [图例文档总览](./packages/docs/gallery/README.md)：运算图元命名、语义 token 和 VuePress 图例入口。
- [u1in-shushi Skill](./packages/skill/src/SKILL.md) 用于第三方项目接入 `@u1in/shushi-core`。本仓库开发以本文件、对应的技术规则文档、源码和测试为准。

`packages/docs-site/vuepress.config.ts` 会排除 README 和部分技术规则文档；不要因为某个 Markdown 没有生成 VuePress 页面，就把它当作过时或无效文档。VuePress 只是发布适配层，`packages/docs/` 才是框架无关的内容源。

## 包职责与架构边界

| 包                                              | 职责                                                 | 不应承担的职责                                       |
| ----------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------- |
| `packages/calculators/src/`                     | 输入校验、运算算法、过程数据和结果契约               | DOM、CSS、SVG、像素坐标或网格排版                    |
| `packages/layout/src/`                          | 把运算结果填写为可编辑的宏源码，并提供兼容的场景入口 | 在布局器中直接复制渲染器逻辑或维护第二套视觉坐标协议 |
| `packages/macro/src/`                           | 解析、格式化、补全、压缩宏源码，并编译为 `GridScene` | 判断具体运算的进位、借位、商或部分积规则             |
| `packages/grid/src/`                            | 通用场景类型、轨道、单元格、图元、几何和样式 token   | 识别加法、减法、乘法或除法语义                       |
| `packages/renderers/src/`                       | 只消费 `GridScene`，提供 DOM/CSS 和 SVG 渲染         | 重新计算运算过程、布局坐标或运算专属规则             |
| `packages/core/`                                | 汇总公开导出、构建 npm 入口和公共 CSS                | 形成与底层包不一致的第二套 API                       |
| `packages/docs/`                                | 维护框架无关的规则、API、宏和图例内容                | 依赖 Vue 组件才能成立的页面逻辑                      |
| `packages/docs-site/src/macro-docs-components/` | 把宏文档源转换为 Vue 页面、预览和交互组件            | 成为宏语言规则的另一份事实来源                       |
| `packages/docs-site/`                           | 配置 VuePress、主题、导航、宏文档展示和发布          | 直接维护计算规则或宏语义                             |
| `packages/web/src/`                             | 首页、路由、计算器页面和宿主交互                     | 把运算规则散落到页面或通用渲染器                     |

必须保持以下数据流：

```text
表达式输入 → shushi → shushiCore → calculators → layout 生成宏源码 → macro 编译为 GridScene → renderers 渲染 DOM/SVG
结构化请求 → shushiCore → calculators → layout 生成宏源码 → macro 编译为 GridScene → renderers 渲染 DOM/SVG
人工宏源码 → macro 解析/编译为 GridScene → renderers 渲染 DOM/SVG
```

### 公共入口选择

- `shushi(expression, options?)` 是默认入口。用户给出算式字符串时，优先使用它；它自动识别连续四则表达式、长除法、短除法、质因数分解、公因数和进制转换。
- `shushiCore(request)` 是结构化入口。只有需要明确指定 `operation`、短除法 `mode`、具名计算选项或逐层调试时才使用它。
- `compute*`、`create*MacroSource`、`compileMacro` 和 `render*` 是分层控制 API，不是普通用户输入的首选入口。
- 所有门户结果都包含 `computation`、`source`、`scene`、`rendered` 和 `inspection`；不要为 DOM、SVG 和 SVG 字符串分别实现计算或坐标逻辑。
- 当前公共 API 以 `packages/core/src/vertical-arithmetic.ts` 为唯一事实来源。旧门户名称、旧请求形状和旧兼容层不再保留；破坏性 API 调整必须同步文档、测试和 Changeset。

- 计算层只输出运算过程和语义 token，不输出 DOM、CSS 或像素坐标。
- 布局层优先生成可复制、可编辑的宏源码；兼容的 `create*GridScene` API 也必须经过统一宏编译链路，不能直接组装另一套场景。
- `GridScene` 是所有渲染器的通用输入。文本单元格可以覆盖场景级对齐；未覆盖时继承场景默认值。
- DOM/CSS 与 SVG 必须支持同一份 `GridScene` 契约。修改一个渲染器时，必须检查另一个渲染器和共享样式是否仍然一致。
- 页面网格采用绝对定位。新增视觉图元优先扩展 `GridCell`、轨道、图元类型和语义样式 token，不要把运算专属坐标写进渲染器。

## 规则与文档同步矩阵

任何会改变用户可见行为、公开 API、数据契约或工程约定的修改，都必须同步实现、文档和测试；不能只改其中一项。

### 新功能交付前的文档总检查

每次新增功能、扩展既有能力或改变可观察行为时，先根据下列清单逐项判断并记录；即使本次没有改动某一项，也要确认它不受影响。不能只在提交说明、测试名或页面提示中留下规则。

- **技术规则**：在 `packages/docs/technical/` 对应的 calculator、layout、grid、macro、API 或 workspace 文档中说明输入边界、算法/排版规则、过程与结果字段、默认值、异常条件和渲染契约；新增规则要补充索引与示例。**新增或修改宏命令时，必须同步更新 VuePress 技术文档：维护 `packages/docs/src/macro/` 的文档内容，并按需要更新 `packages/docs-site/` 的导航、展示组件和测试，不能只改实现或留下未发布的内部说明。新增独立宏页面时，必须同时确认页面路由存在，且能从相关 VuePress 侧栏、目录或索引页面进入；仅有 Markdown 或页面数据、但没有可发现入口，不视为文档完成。**
- **对外 Skill**：功能、安装方式或使用流程变化时，检查 `packages/skill/src/SKILL.md`，并同步受影响的参考资料。`references/installation.md` 负责安装验证，`references/api.md` 负责签名与数据契约，`references/workflows.md` 与 `references/troubleshooting.md` 分别负责实现流程与排错。
- **公开说明与发布材料**：修改门户、表达式语法、公开类型、宏词表或 npm 使用方式时，同步 `README.md`、`packages/core/README.md`、`packages/docs/technical/api/`、`packages/docs/macro/`、`packages/docs/src/macro/` 以及必要的 VuePress 适配；面向 npm 使用者的行为变化必须补 Changeset。
- **页面、图例与示例**：功能在主页、文档站或命名图谱中可见时，同步计算器示例、`packages/docs/gallery/`、`packages/docs/src/gallery/`、Vue 图例和字段注释，避免展示规则与实际宏源码或 `GridScene` 不一致。
- **验证记录**：实现、文档和 Skill 同步完成后，按改动范围运行类型检查、测试、应用构建和文档构建；交付时明确说明更新过哪些文档入口及验证结果。

### 计算器

修改输入约束、逐位算法、进位/借位、补零、终止条件、过程字段、结果字段或异常处理时：

- 更新 `packages/docs/technical/calculator/` 下对应文档：加法、减法、乘法、除法或短除法；
- 更新 `packages/docs/technical/calculator/README.md`（新增运算时必须补索引）；
- 同步更新 `packages/docs/technical/api/` 中受影响的公开 API 页面、示例和类型说明；
- 同步实现测试、页面示例和结果展示；
- 如果是面向 `@u1in/shushi-core` 用户的变更，补充 Changeset。

### 门户 API 与 Skill

修改 `shushi`、`shushiCore`、`ShushiRequest`、`ShushiExpressionOptions`、门户返回值或表达式输入语法时，必须同步：

- `packages/core/src/vertical-arithmetic.ts` 及其测试；
- `packages/docs/technical/api/` 下的门户 API 页面；
- `packages/skill/src/SKILL.md` 及同目录中的 `references/`；
- 根目录 `README.md` 与 `packages/core/README.md`；
- 面向 npm 使用者的 Changeset。

门户文档必须明确表达式入口和结构化入口的选择边界，不能只列出底层 `compute*` API；示例中的参数顺序、默认渲染模式和短除法语法必须与源码一致。

### 竖式布局

修改行列结构、轨道、对齐、过程数字、横线、符号、进位/借位、辅助网格、播放步骤或教学标注时：

- 更新 `packages/docs/technical/layout/` 下对应运算的专项布局规则；
- 更新 `packages/docs/technical/layout/README.md`（新增运算时必须补索引）；
- 如果修改共享网格契约、轨道或 token，同时更新 `packages/docs/technical/grid/网格架构.md`；
- 如果改变图例名称、线框范围或实际网格单元格，同时更新 `packages/docs/gallery/`、`packages/docs/src/gallery/` 以及对应 Vue 图例；
- 检查计算器结果、宏源码、`GridScene`、DOM/CSS 和 SVG 的一致性。

### 宏语言与宏文档

修改宏命令、定位方向、符号、边框、语法糖、解析器、AST、格式化、压缩、宏编译或公开宏词表时：

- 更新 `packages/docs/macro/` 中对应的宏说明；
- 更新 `packages/docs/technical/macro/网格宏文档包.md`，说明文档源、运行组件和测试关系；
- **同步更新 VuePress 技术文档**：维护 `packages/docs/src/macro/` 中的页面数据、示例、类型或 API 内容，并按新增/变更范围更新 `packages/docs-site/` 的导航、路由映射、展示组件、图例、样式和测试；新增独立页面还必须为用户提供侧栏、目录或索引入口，并在文档构建后确认该入口可到达页面；
- 不能把“宏文档数据源已修改”当成“VuePress 页面已更新”：对于已有页面，必须沿路由壳（例如 `<MacroDocCatalog ... slug="line" />`）核对对应的 `slug` 数据，并检查最终页面的可见标题、段落、参数和示例；用户提供页面截图或指出页面旧文案时，必须以页面实际显示内容为准修复，不能只检查源文件或仅以构建成功作为完成依据。
- 修改实现或文档内容前，必须检查对应的 `packages/docs/technical/`、`packages/docs/macro/`、根目录 `README.md` 和受影响包的 `README.md` 是否已有相关记录；如果存在旧规则、参数、默认值或示例，必须同步更新为实际实现，不能只更新 Agent 说明。
- 更新宏解析、编译、格式化或文档测试。

### 网格、样式与渲染器

修改 `GridScene`、轨道、单元格、图元、几何计算、默认/单元格对齐、样式 token、DOM/CSS、SVG、交互选择或渲染器配置时：

- 更新 `packages/docs/technical/grid/网格架构.md`；
- 更新受影响运算的布局规则和图例文档；
- 同时验证 DOM/CSS 与 SVG；
- 更新几何、渲染和交互测试；
- 不要在通用渲染器中新增运算专属分支。

### 图例、命名图谱与 JSON 契约

- 新增或修改命名图谱时，术语、线框范围、JSON 字段注释和实际 `GridScene` 单元格必须一致。
- 修改除法计算器返回的 JSON 字段、含义、示例或过程契约时，必须同步更新 `packages/web/src/pages/DivisionNamingMapPage.vue` 的字段注释和展示说明。
- 图例数据优先维护在 `packages/docs/src/gallery/` 和 `packages/docs/gallery/`；页面只负责展示，不要复制维护第二份命名规则。

### 路由、配置与发布文档

- 修改路由、页面结构、配置项、VuePress 导航、文档过滤规则或发布方式时，检查 `packages/docs/technical/workspace/前端应用与工作区说明.md`、相关 README、`packages/docs-site/` 配置和文档测试。
- 每次 GitHub 发布（npm 版本 `v<版本号>` 与原生 LaTeX 版本 `latex-v<版本号>`）都必须把 `shushi.sty` 与 `example.tex` 作为同名独立文件附件上传到对应 GitHub Release；原生 LaTeX 发布还包含 `shushi-latex-<版本号>.zip` 与示例 PDF，文档站下载页同时提供两个单文件的下载链接。修改发布流程时同步 `scripts/package-latex.mjs`、`.github/workflows/latex.yml`、`scripts/latest-latex-release.mjs` 和 `packages/docs-site/src/components/LatexDownloads.vue`。
- `packages/docs/` 是框架无关的唯一文档源；`packages/docs-site/` 只做 VuePress 适配，不能把技术规则只写在 Vue 文件或 VuePress 配置中。
- 根目录 `README.md` 与 `packages/core/README.md` 是两份需要手动保持一致的项目/npm 包说明；构建脚本不会自动复制 README。修改根目录 README 的通用安装、Skill、API 或使用说明时，必须同步修改 `packages/core/README.md`，并在同一提交中提交。
- 修改 `u1in-shushi` 的名称、调用方式或安装路径时，同步检查两个 README、两个首页中的安装与调用示例，以及 Skill 的 frontmatter 和 Loom 配置。两个首页的安装指令使用 Loom 配置里的发布地址。

### 公开 API 文档页面格式

- `packages/docs/src/macro/` 中的公开 API 页面统一按五段顺序编写：`名称` → `例子` → `作用` → `函数签名和属性说明` → `注意事项`；不要为单个 API 另起不一致的章节顺序，补充说明应合并到这五段中。
- API 页面中的代码块必须显式声明高亮语言（通常为 `typescript` 或 `css`），保持规范缩进和可复制格式；示例应携带解释环境、关键步骤、返回值或边界条件所必需的中文注释，不添加显而易见的逐行注释。
- 新增 API 页面时同步更新 `packages/docs/technical/api/` 页面入口、`packages/docs-site/vuepress.config.ts` 导航、`packages/docs-site/src/components/MacroDocCatalog.vue` 路由映射和宏文档章节顺序测试；文档源仍以 `packages/docs/` 为事实来源。

## 代码与内容规范

- 新写的 JavaScript/TypeScript 函数默认使用箭头函数；只有需要独立 `this` 绑定时才使用普通函数。
- 新增或修改的代码补充必要的中文注释，说明模块职责、关键状态、算法步骤、边界条件或不直观的实现原因；不要为显而易见的逐行赋值添加无信息量注释。
- 优先使用十进制字符串处理运算输入，避免将大整数转换为 JavaScript `number` 造成精度丢失。
- `computeDivision` 的参数顺序是 `divisorValue, dividendValue`，即除数在前、被除数在后。
- 渲染浏览器网格时导入 `@u1in/shushi-core/style.css`；纯计算、宏解析、编译、几何查询和文本提取不应依赖 DOM。
- 保持公开 API 的类型、字段名、字段含义和错误边界稳定；需要破坏性变更时，先同步文档、测试、Changeset 和迁移说明。
- 不要编辑 `dist/` 或 `.vuepress/` 等生成目录来修复源码问题；修改源文件后通过构建重新生成。

## 开发、验证与发布

### 常用命令

从仓库根目录使用现有包管理器执行：

```bash
npm run dev           # 启动首页演示
npm run docs:dev      # 启动 VuePress 文档站
npm run typecheck     # 检查统一入口和首页应用类型
npm run test          # 运行 Web 与宏文档测试
npm run build         # 构建 core 和首页应用
npm run build:skill   # 用 Loom 构建 Skill 发布目录
npm run release:skill # 用 Loom 生成本地 Skill 发布提交
npm run docs:build    # 构建文档站
```

### 验证要求

- 规则、算法、公开 API、布局、网格或渲染器实现发生变化时，至少运行 `npm run typecheck`、`npm run test` 和 `npm run build`。
- 文档源、宏文档组件、VuePress 配置或导航发生变化时，运行 `npm run docs:build`；如果同时修改实现，仍需运行完整的类型检查、测试和应用构建。
- 发布前使用 `npm run release:check`，它会执行类型检查、测试和构建。
- 验证失败时报告实际失败命令和原因，不要通过删除测试、跳过构建或修改锁文件来掩盖问题。

### Changesets 与 npm 发布

- 版本更新默认只提升小版本号（`major.minor.patch` 中的 `minor`，例如 `5.0.0 → 5.1.0`），包括有破坏性变更时；只有用户明确提出更新大版本时才提升 `major`。此规则也适用于独立维护版本号的 `u1in-shushi` Skill。破坏性变更仍须明确记录影响和迁移说明。
- 每个面向 `@u1in/shushi-core` 用户的功能、修复、行为或公开文档变更都应新增 Changeset：`npm run changeset`。
- 根据上述版本规则选择 Changeset 类型；默认使用 `minor`，仅在用户明确要求更新大版本时使用 `major`。
- 发布流程使用 `npm run release:version`、`npm run release:check` 和 `npx changeset publish`；不要手工修改版本号或 CHANGELOG 来替代 Changesets。
- GitHub Release 的标题统一使用 `v<版本号>` 格式，例如 `v0.5.0`；不要在标题中重复 npm 包名或其他前缀。
- `packages/core/README.md`、`CHANGELOG.md`、`LICENSE` 和 `dist/` 是 npm 包发布内容的一部分；README 变更必须和根 README 按同步规则处理。

## Git 与交付规范

- 提交说明使用 Conventional Commits：`<type>(<scope>): <中文说明>`。
- `type` 使用 `feat`、`fix`、`refactor`、`docs`、`test`、`chore` 等英文约定；`scope` 使用英文模块、文件或功能名；冒号后的说明使用中文。
- 示例：`fix(renderers): 修复 SVG 竖式线条显示`、`docs(skill): 更新 u1in-shushi 使用说明`。
- 不要在用户没有要求时创建提交、推送、发布 npm、创建 Release 或修改远程仓库。
- 完成交付时说明：修改内容、影响范围、验证命令及结果；若有未解决问题，明确指出阻塞原因和后续动作。
