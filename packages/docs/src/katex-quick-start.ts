/** 文档站首页的 KaTeX 安装和最小接入内容；完整规则见 KaTeX 教程。 */
export const katexQuickStart = {
  label: 'KaTeX',
  install: 'npm install katex @u1in/shushi-core',
  usage: `import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const element = document.createElement('div')
document.body.append(element)
katex.render(String.raw\`\\shushi{356+278}\`, element, { macros: createKatexMacros() })`,
  installHint: '在网页项目中安装 KaTeX 和竖式核心包。',
  usageHint: '加载 KaTeX 样式并注册宏，然后在公式中输入算式。',
  links: [
    { label: 'KaTeX 教程', link: '/katex' },
    { label: 'KaTeX 宏命令参考', link: '/reference/katex-commands' },
  ],
}
