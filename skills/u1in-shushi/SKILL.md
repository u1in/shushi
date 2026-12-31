---
name: u1in-shushi
description: Use when using @u1in/shushi-core for vertical arithmetic, grid macros, GridScene, or DOM/SVG rendering, using Shushi in LaTeX, or exporting grid macros as SVG or PNG with shushi-image.
metadata:
  version: 1.9.0
---

# `u1in-shushi` Skill

## 等待用户答复

目的：在需要用户提供信息或做决定时拿到真实答复。默认选项、超时、弹窗被收起都不是答复。

### 判断

必须问：操作不可逆或影响超出当前任务（删除、覆盖、发布、推送、改用户配置）；缺关键输入且无法从已有信息推断（目标路径、范围、凭据）；有多个合理方案且取舍取决于用户偏好。

不必问：能从文件、命令输出或上文确认的事实，自己去查；有可回退的保守默认，且能在结果里标注假设；用户已经回答过同一问题，同一会话不再追问。

一次只提一组问题；需要多个决定时合并成一次提问，避免连环弹窗。每个问题给出可选项与默认建议，标明哪一项不可逆。

### 执行

优先使用会等待答复的工具（结构化提问或表单），不要用自己写的「请回复 Y / N」代替，也不要一边提问一边推进其他步骤。

工具立即返回、答复尚未到达时，停止调用其他工具并结束本轮，等用户回复后再继续。超时、取消、弹窗被收起一律记为未答复，保持待定，不假设任何选项。

宿主没有交互工具时，把问题、可选项和默认建议一次写清，结束本轮，等待用户以文本回复。

### 结论与降级

记录用户答复，按答复继续；没有答复时保持待定，不猜测。

- 用户改变主意：以最新答复为准，不回头重问已确认的事项。
- 答复与已知事实矛盾：指出矛盾并问一次，不擅自取舍。
- 答复只覆盖部分问题：按已回答部分继续，剩余项再问一次。

## 确认执行环境

目的：确定后续命令在哪个系统、哪个用户、哪个路径根下执行。结论只对当前会话有效，换主机、WSL 发行版或用户后重做。

### 判断

先看执行工具已经给出的信息，不够时只在目标环境跑一条命令。路径写法、工具名和用户默认 shell 都不能单独判定系统。

| 信号 | 结论 |
| --- | --- |
| 执行工具报告进程在 Windows 上运行 | Windows 原生 |
| `uname -s` 为 `Linux`，且 `WSL_DISTRO_NAME`、`WSL_INTEROP` 或 `uname -r` 含 WSL 标记 | WSL，还需确认发行版 |
| `uname -s` 为 `Linux`，无上述标记 | Linux |
| `uname -s` 为 `Darwin` | macOS |

Windows 侧无法从工具信息判断时，在 PowerShell 执行 `[System.Environment]::OSVersion.Platform`，返回 `Win32NT` 即为 Windows 原生。

用户指定了目标环境时直接使用，不再探测其他环境；用户改变目标，或实际环境与目标不一致时重做本节。Windows 用户未指定目标时，在 Windows 侧执行 `wsl.exe --list --verbose`：有可用发行版或无法判断时问一次在 Windows 原生还是 WSL 执行，选 WSL 时确认发行版；确认没有可用发行版时用 Windows 原生。Linux 与 macOS 不询问。

项目位于 WSL 内时，读写文件、装依赖、跑测试都在 WSL 内完成，Windows 侧只用于启动和路径换算；不要把一侧的路径、解释器或工具链拿到另一侧使用。确认系统后固定在一侧执行，本次会话不再跨侧切换。

### 执行

| 环境 | 主目录来源 |
| --- | --- |
| Windows 原生 | PowerShell 读 `$HOME`，cmd.exe 读 `%USERPROFILE%` |
| WSL | 在选定发行版内读取目标用户 `$HOME` |
| Linux、macOS | 当前 `$HOME` |

主目录与路径变量在加载过用户配置的会话里读取，不用解释器或工具的默认值。相对路径以命令的实际工作目录为准。

执行工具启动的 shell 与用户日常的 shell 可能不同，`$SHELL` 只表示后者，不要据此推断当前 shell。优先复用已经初始化的会话；看不出当前 shell 且会影响命令时问一次，不要根据路径猜测。

加载用户配置，让后续命令用上一致的 `PATH`、版本管理器和环境变量。执行工具没有加载配置，且启动文件的路径和用途已确认时，按下表处理；用户给出明确的初始化命令时按其配置执行。

| shell | 加载方式 |
| --- | --- |
| Bash | 配置在 `~/.bashrc` 时执行 `source ~/.bashrc`；在登录启动文件时用用户平常的登录方式 |
| Zsh | 执行 `source "${ZDOTDIR:-$HOME}/.zshrc"` |
| Fish | 交给 Fish 自行加载；需要手动时执行 `source ~/.config/fish/config.fish` |
| PowerShell | 按宿主配置启动，或点源已确认存在的 profile，如 `. $PROFILE` |
| cmd.exe | 用已初始化的命令提示符，或用户指定的初始化批处理 |
| 其他 shell | 用该 shell 自己的启动方式 |

配置只在交互或登录会话生效时，用相应会话执行后续命令。每次工具调用都新起进程时，把初始化和实际命令放进同一次调用。

跨 Windows 与 WSL 使用文件时，先换算成目标环境的路径再访问；Windows 能浏览 WSL 目录，不代表该路径对 WSL 进程有效。

### 结论与降级

只保留三项结论：系统与发行版、执行用户、路径根。后续命令直接用具体路径，不保留未确认的猜测。

- 信息不足且影响要读写的位置：问一次，不反复探测。
- 信息不足但不影响当前步骤：按最保守的假设继续，在结果中标注假设。
- 只做只读分析、不落盘：可省略路径换算，仍需确认系统，避免给出无法执行的命令。
- 命令仍不可用：先确认是否安装、是否在当前 `PATH`，再决定装不装；不要为绕过加载问题去改用户配置或全局 `PATH`。

**执行前**：运行 `node scripts/check-updates.mjs`（只读，3 秒内返回；无 node 跳过）。输出 `outdated` 时告知用户本地与上游版本并询问是否更新，不自行覆盖；输出其他内容忽略。

在宿主项目中用 `@u1in/shushi-core` 计算竖式、生成可编辑宏源码并渲染。第三方项目从这个公开 npm 包导入 API，浏览器样式从其公开 CSS 子路径导入。

## 选用入口

- 在 `.tex` 文档中使用竖式时，选用独立的 `shushi.sty`（非 npm 包，需 LaTeX 2022-06-01 或更新版本、PGF/TikZ 与 xint，支持 pdfLaTeX、XeLaTeX、LuaLaTeX）。算式使用 `\shushi{356+278}`，支持两个非负小数的单一加、减、乘、长除以及正整数质因数分解；组合算式、公因数和进制转换不在 LaTeX 出口范围内。分号行最简宏使用 `\shushiMacro{...}`。长除法默认最多五位小数，整数商和余数用 `\shushi[division=remainder]{17/5}`。安装、选项与最简宏范围见[原生 LaTeX 出口参考](references/latex.md)。
- 在 KaTeX 公式中使用竖式时，安装 `katex` 与核心包，将 `createKatexMacros()` 传给 `macros`，使用 `\shushi{...}` 或 `\shushiMacro{...}`；见[安装参考](references/installation.md)。
- 在 MathJax 4 网页公式中使用竖式时，加载独立 `shushi-mathjax.js`，使用 `\shushi{356+278}` 或 `\shushiMacro{...}`；安装和限制见[安装参考](references/installation.md)。
- 需要网页或 Node.js 竖式时，使用 `shushi()` 或 `shushiCore()` 输出 DOM/SVG。
- 将宏导出为 SVG 或 PNG 时，使用 `@u1in/shushi-image` 的 API 或 `shushi-image` 命令。CLI 接收宏源码参数，支持用 `--config` 读取 JSON 配置。见[安装参考](references/installation.md#图片导出-cli)和[导出工作流](references/workflows.md#导出宏图片文件)。
- 用户给出算式时调用 `shushi(expression, options?)`。普通加减乘从左到右计算，乘号也接受 `*`、`x`、`X`。长除法单独输入，如 `10230 ÷ 25` 或 `10230 / 25`。短除法的 `|48` 表示质因数分解，`|12 18` 表示自动试除求公因数，`(13)2` 表示转为二进制。
- 请求已经结构化或明确要求指定短除法除数等细节时，调用 `shushiCore(request)`。结构化长除法使用 `divisor` 和 `dividend`，底层 `computeDivision` 的位置参数也按除数、被除数顺序传入。
- 只取计算过程时使用 `compute*`；从计算过程生成源码时使用 `create*MacroSource`；手写宏使用 `compileMacro`；已有 `GridScene` 时可直接用对应渲染器。

加减乘和长除法接受非负十进制小数，短除法使用整数。大数和需要保留输入小数位时使用字符串。播放竖式时，每次调整 `settings.visibleStepCount` 并由门户重新生成场景；总步数可从 `computation.calculationSteps.length` 读取。乘法默认隐藏零乘数的部分积行，需要显示时设置 `showZeroMultiplicationSteps: true`；这不影响计算和播放步数。

## 安装、渲染与编辑

按宿主项目的包管理器安装 `@u1in/shushi-core`，然后在 Node.js 中调用 `shushi('2 + 3')` 验证。运行环境、验证命令和浏览器样式见[安装参考](references/installation.md)。

门户返回 `computation`、`source`、`scene`、`rendered` 和 `inspection`。默认 `svg-string` 适用于 Node.js、SSR 和文件导出；浏览器可选 `div` 或 `svg`，需要挂载时传 `el`，并按需导入 `@u1in/shushi-core/renderer.css`。独立 SVG 可用 `embedFont: true` 嵌入内置字体。计算过程、宏源码和 `GridScene` 在渲染之前就已生成。

手写宏优先用简易语法，例如 `3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;`。从 `@u1in/shushi-core` 5.0.0 起，计算器生成的宏不包含样式 `KV`，自动配色默认关闭。向门户或宏编译器传入 `colorTheme` 来启用，或在显式宏中使用 `KV(autoColor, true)` 启用内置主题。复制计算器生成的宏用 `minifyMacroForCopy(source)`；需要显式结构或场景配置时用 `completeMacro(source)`。可视化编辑用 `createMacroAstInspection`；用 `updateElementSymbol` 把居中文字改为 `SQ`、`TRI`、`RND`，再用返回的 `scene` 渲染、`source` 或 AST 回写。该接口从 `@u1in/shushi-core` 4.3.0 开始提供；细节见 [API 参考](references/api.md)。

## 按需查阅

- [原生 LaTeX 出口参考](references/latex.md)：宏包安装、原生 LaTeX 范围、选项与最简宏限制。
- [宏语法快速开始](references/macro-syntax.md) 用于手写、编辑和排查宏源码，涵盖简易语法、宏命令、短除法和常见错误。
- [安装参考](references/installation.md)：运行时、registry、安装验证和浏览器样式。
- [API 参考](references/api.md)：表达式、结构化请求、宏编辑及渲染选项。
- [公开导出](references/public-exports.md)：各层 API 和公开类型速查。
- [实现工作流](references/workflows.md)：表达式渲染、播放、宏编辑、场景复用和图片导出。
- [故障排查](references/troubleshooting.md)：输入、渲染、宏语法和 AST 编辑。
