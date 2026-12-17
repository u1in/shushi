import { viteBundler } from '@vuepress/bundler-vite'
import { defaultTheme } from '@vuepress/theme-default'
import { defineUserConfig } from 'vuepress'
import { resolve } from 'node:path'
import { createDocSidebar, docHeroActions, docNavbar } from './src/navigation'

const brandLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#ffffff"/><path d="M50 22H18V38Q18 48 10 48" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="30" width="10" height="10" rx="3" fill="#0f172a"/><rect x="40" y="30" width="10" height="10" rx="3" fill="#4166b6"/></svg>`
const brandLogoDataUri = `data:image/svg+xml,${encodeURIComponent(brandLogoSvg)}`

/**
 * 集中文档站只负责内容组织和发布，不承载计算器业务路由。
 * 文档站独立挂在 /doc/，避免与根路径的竖式·Shushi 首页混在一起。
 */
export default defineUserConfig({
  lang: 'zh-CN',
  // GitHub Pages 将演示首页发布在仓库根路径，VuePress 文档在本地和发布环境都使用 /doc/。
  base: process.env.GITHUB_ACTIONS ? '/shushi/doc/' : '/doc/',
  title: '竖式·Shushi',
  description: '教程、操作指南、API 与宏参考，以及竖式的设计说明。',
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: brandLogoDataUri }]],
  clientConfigFile: resolve(process.cwd(), 'vuepress.client.ts'),
  // README 是文档包维护者说明，不是用户手册页面；VuePress 使用专门的 index.md 作为首页。
  // README 与内部契约文档只属于文档源包，不作为用户手册页面发布。
  pagePatterns: [
    '**/*.md',
    '!.vuepress',
    '!**/README.md',
    '!technical/calculator/**',
    '!technical/layout/**',
    '!technical/grid/**',
    '!technical/macro/**',
    '!technical/workspace/**',
    '!macro/网格宏语言规则.md',
  ],
  /**
   * 首页元数据属于发布适配层，不写回框架无关的 packages/docs Markdown。
   * 未来替换文档框架时，只需替换 docs-site，不必清理 VuePress frontmatter。
   */
  extendsPage(page) {
    if (page.path !== '/') return
    Object.assign(page.frontmatter, {
      home: true,
      sidebar: false,
      heroText: '竖式·Shushi',
      tagline: '把加减乘除的每一步，排成可编辑、可播放的教学竖式',
      actions: docHeroActions,
      footer: 'Copyright © 2026 u1in · 竖式·Shushi · Released under the MIT License',
    })
  },
  bundler: viteBundler(),
  theme: defaultTheme({
    repo: 'u1in/shushi',
    docsRepo: 'u1in/shushi',
    docsDir: 'packages/docs',
    // 文档页只保留正文与侧边栏，隐藏默认主题提供的编辑和前后页导航控件。
    editLink: false,
    prev: false,
    next: false,
    // Markdown 代码块使用成对的 PrismJS 主题，确保浅色/深色模式切换时背景和语法色同步变化。
    themePlugins: {
      prismjs: {
        themes: {
          light: 'one-light',
          dark: 'one-dark',
        },
      },
    },
    // 侧边栏完全由共享导航数据管理，避免把正文 h2/h3 再复制成嵌套菜单。
    sidebarDepth: 0,
    navbar: docNavbar,
    sidebar: createDocSidebar(),
  }),
})
