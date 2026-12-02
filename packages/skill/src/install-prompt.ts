/// <reference types="vite/client" />

import readme from '../../../skills/u1in-shushi/README.md?raw'

// 两个首页共用 Loom 插入 README 的单行指令，发布地址和安装文案随产物一起更新。
const prompt = /^## 安装\r?\n\r?\n```text\r?\n([^\r\n]+)\r?\n```\r?$/m.exec(readme)?.[1]
if (!prompt) throw new Error('Loom 生成的 Skill README 缺少安装指令。')

export const skillInstallPrompt = prompt
