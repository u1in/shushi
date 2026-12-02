import { readFile } from 'node:fs/promises'
import { defineConfig } from '@u1in/loom-core'

const macroQuickStart = new URL('../docs/macro/快速开始.md', import.meta.url)
const macroDocsUrl = 'https://u1in.github.io/shushi/doc/macro/'

export default defineConfig({
  skillsPath: 'src/SKILL.md',
  // 首页集成模块供工作区使用，Skill 只分发文档和参考资料。
  exclude: ['install-prompt.ts'],
  // Loom 在输出目录下创建 skills/，这里直接使用仓库根目录。
  output: '../..',
  // 仅配置安装地址，Skill 包内的参考资料链接仍使用相对路径。
  installDoc: { source: 'https://github.com/u1in/shushi/tree/skill-release/skills/{{name}}' },
  plugins: [
    {
      name: 'shushi:macro-syntax-reference',
      apply: ({ onEmitFiles }) => {
        onEmitFiles(async ({ emit }) => {
          const source = await readFile(macroQuickStart, 'utf8')
          // 共用文档正文，继续阅读的链接指向 VuePress 发布后的页面。
          const reference = source
            .replace(/\r\n?/g, '\n')
            .replace(/^---\n[\s\S]*?\n---\n\n/, '')
            .replace(/\]\(\.\/([^\n)#?]+)\.md(?=[)#?])/g, (_, page) => `](${new URL(`${page}.html`, macroDocsUrl)}`)
          emit('references/macro-syntax.md', reference)
        })
      },
    },
  ],
})
