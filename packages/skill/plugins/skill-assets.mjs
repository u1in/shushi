import { readFile } from 'node:fs/promises'

const macroQuickStart = new URL('../../docs/macro/快速开始.md', import.meta.url)
const macroDocsUrl = 'https://u1in.github.io/shushi/doc/macro/'
const license = new URL('../../../LICENSE', import.meta.url)

/** 将项目许可证和宏语法参考放入可独立安装的目录。 */
export default {
  name: 'shushi:skill-assets',
  apply: ({ onEmitFiles }) => {
    onEmitFiles(async ({ emit }) => {
      const [source, licenseText] = await Promise.all([readFile(macroQuickStart, 'utf8'), readFile(license, 'utf8')])
      // 保留参考正文，将「继续阅读」链接映射到公开文档。
      const reference = source
        .replace(/\r\n?/g, '\n')
        .replace(/^---\n[\s\S]*?\n---\n\n/, '')
        .replace(/\]\(\.\/([^\n)#?]+)\.md(?=[)#?])/g, (_, page) => `](${new URL(`${page}.html`, macroDocsUrl)}`)
      emit('references/macro-syntax.md', reference)
      emit('LICENSE', licenseText.replace(/\r\n?/g, '\n'))
    })
  },
}
