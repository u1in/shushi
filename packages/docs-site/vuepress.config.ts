import { viteBundler } from '@vuepress/bundler-vite'
import { defaultTheme } from '@vuepress/theme-default'
import { defineUserConfig } from 'vuepress'
import { resolve } from 'node:path'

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
      actions: [
        { text: 'KaTeX 教程', link: '/katex', type: 'default' },
        { text: '原生 LaTeX 教程', link: '/latex', type: 'default' },
        { text: '网页与 Node.js 教程', link: '/tutorials/web-api', type: 'default' },
        { text: 'API 参考', link: '/technical/api/shushi', type: 'default' },
      ],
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
    // 侧边栏完全由下方显式目录管理，避免把正文 h2/h3 再复制成嵌套菜单。
    sidebarDepth: 0,
    navbar: [
      { text: '教程', link: '/katex' },
      { text: '操作指南', link: '/guides/step-playback' },
      { text: '参考', link: '/technical/api/shushi' },
      { text: '解释', link: '/explain/architecture' },
      { text: '图例', link: '/gallery/加法' },
      { text: '更新日志', link: '/更新日志' },
      { text: '项目主页', link: 'https://u1in.github.io/shushi/' },
    ],
    sidebar: {
      '/': [
        {
          text: '教程',
          collapsible: false,
          children: [
            { text: 'KaTeX 教程', link: '/katex' },
            { text: '原生 LaTeX 教程', link: '/latex' },
            { text: '网页与 Node.js 教程', link: '/tutorials/web-api' },
          ],
        },
        {
          text: '操作指南',
          collapsible: false,
          children: [
            { text: '获取过程数据并播放步骤', link: '/guides/step-playback' },
            { text: '常见问题与排查', link: '/guides/troubleshooting' },
          ],
        },
        {
          text: '参考',
          collapsible: false,
          children: [
            { text: 'API 参考', link: '/technical/api/shushi' },
            { text: '宏语言参考', link: '/macro/快速开始' },
            { text: '图例文档', link: '/gallery/加法' },
            { text: '更新日志', link: '/更新日志' },
          ],
        },
        {
          text: '解释',
          collapsible: false,
          children: [{ text: '一条竖式怎样从输入到画面', link: '/explain/architecture' }],
        },
      ],
      '/macro/': [
        {
          text: '快速开始',
          collapsible: false,
          children: [
            { text: '宏命令快速开始', link: '/macro/快速开始' },
            { text: '前言', link: '/macro/入门' },
            { text: '基础语法规则', link: '/macro/语法基础' },
            { text: '完整版 ↔ 简易版', link: '/macro/完整版与简易版' },
          ],
        },
        {
          text: '结构宏命令',
          collapsible: false,
          children: [
            { text: 'GRID · 网格根节点', link: '/macro/basic/GRID' },
            { text: 'ROW · 数字行', link: '/macro/basic/ROW' },
            { text: 'CELL · 同格图元容器', link: '/macro/basic/CELL' },
            { text: 'EMPTY · 占位空单元格', link: '/macro/basic/EMPTY' },
            { text: 'LINE · 行级横线', link: '/macro/basic/LINE' },
            { text: 'DIV · 短除法分割边界', link: '/macro/basic/DIV' },
            { text: 'VALUE · 短除法数值组', link: '/macro/basic/VALUE' },
            { text: 'STYLE · 受限线条样式', link: '/macro/basic/STYLE' },
            { text: 'KV · 配置键值对', link: '/macro/basic/KV' },
          ],
        },
        {
          text: '定位宏命令',
          collapsible: false,
          children: [
            { text: 'LT · 左上', link: '/macro/orientation/LT' },
            { text: 'MT · 中上', link: '/macro/orientation/MT' },
            { text: 'RT · 右上', link: '/macro/orientation/RT' },
            { text: 'ML · 左中', link: '/macro/orientation/ML' },
            { text: 'MM · 居中', link: '/macro/orientation/MM' },
            { text: 'MR · 右中', link: '/macro/orientation/MR' },
            { text: 'LB · 左下', link: '/macro/orientation/LB' },
            { text: 'MB · 中下', link: '/macro/orientation/MB' },
            { text: 'RB · 右下', link: '/macro/orientation/RB' },
            { text: 'RBL · 右边界', link: '/macro/orientation/RBL' },
          ],
        },
        {
          text: '符号与边框',
          collapsible: false,
          children: [
            { text: 'STRIKE · 数字删除线', link: '/macro/symbol/STRIKE' },
            { text: 'STRIKEDOT · 带删除线的小数点', link: '/macro/symbol/STRIKEDOT' },
            { text: 'BRACKET · 厂字弯', link: '/macro/symbol/BRACKET' },
            { text: 'TBD · 上边框', link: '/macro/symbol/TBD' },
            { text: 'RBD · 右边框', link: '/macro/symbol/RBD' },
            { text: 'BBD · 下边框', link: '/macro/symbol/BBD' },
            { text: 'LBD · 左边框', link: '/macro/symbol/LBD' },
          ],
        },
        {
          text: '别名宏',
          collapsible: false,
          children: [
            { text: 'MTD · 顶部借位点', link: '/macro/orientation/MTD' },
            { text: 'DOT · 小数点', link: '/macro/symbol/DOT' },
            { text: 'SQUARE / SQ · 方框符号', link: '/macro/symbol/SQUARE' },
            { text: 'TRIANGLE / TRI · 三角符号', link: '/macro/symbol/TRIANGLE' },
            { text: 'ROUND / RND · 圆形符号', link: '/macro/symbol/ROUND' },
          ],
        },
        {
          text: '简易写法细则',
          collapsible: false,
          children: [
            { text: '顶层分号行', link: '/macro/sugar/顶层分号行' },
            { text: '方括号 CELL 简写', link: '/macro/sugar/方括号CELL简写' },
            { text: '零参数省略', link: '/macro/sugar/零参数省略' },
          ],
        },
        {
          text: '示例与排错',
          collapsible: false,
          children: [
            { text: '录入示例', link: '/macro/录入示例' },
            { text: '注意事项', link: '/macro/注意事项' },
          ],
        },
      ],
      '/technical/': [
        {
          text: '主题与渲染外观',
          collapsible: false,
          children: [{ text: 'colorTheme 颜色主题', link: '/technical/colorTheme主题' }],
        },
        {
          text: 'API 文档',
          collapsible: false,
          children: [
            {
              text: '常用 API',
              collapsible: false,
              children: [
                { text: 'shushi', link: '/technical/api/shushi' },
                { text: 'shushiCore', link: '/technical/api/shushiCore' },
                { text: 'compileMacro', link: '/technical/api/compileMacro' },
                { text: 'parseMacro', link: '/technical/api/parseMacro' },
                { text: 'formatMacro', link: '/technical/api/formatMacro' },
                { text: 'completeMacro', link: '/technical/api/completeMacro' },
                { text: 'unformatMacro', link: '/technical/api/unformatMacro' },
                { text: 'minifyMacro', link: '/technical/api/minifyMacro' },
                { text: 'minifyMacroForCopy', link: '/technical/api/minifyMacroForCopy' },
                { text: 'createMacroAstInspection', link: '/technical/api/createMacroAstInspection' },
                { text: 'renderDomGrid', link: '/technical/api/renderDomGrid' },
                { text: 'renderSvgGrid', link: '/technical/api/renderSvgGrid' },
                { text: 'renderSvgString', link: '/technical/api/renderSvgString' },
                { text: 'createKatexMacros', link: '/technical/api/createKatexMacros' },
                { text: 'GridScene', link: '/technical/api/GridScene' },
                { text: 'extractVisibleTextRows', link: '/technical/api/extractVisibleTextRows' },
              ],
            },
            {
              text: '高级 API',
              collapsible: true,
              children: [
                { text: 'compileMacroAst', link: '/technical/api/compileMacroAst' },
                { text: 'minifyMacroAst', link: '/technical/api/minifyMacroAst' },
                { text: 'minifyMacroForCopyAst', link: '/technical/api/minifyMacroForCopyAst' },
                { text: 'computeAddition', link: '/technical/api/computeAddition' },
                { text: 'computeSubtraction', link: '/technical/api/computeSubtraction' },
                { text: 'computeMultiplication', link: '/technical/api/computeMultiplication' },
                { text: 'computeDivision', link: '/technical/api/computeDivision' },
                { text: 'computeShortDivision', link: '/technical/api/computeShortDivision' },
                { text: 'computeCompositeArithmetic', link: '/technical/api/computeCompositeArithmetic' },
                { text: 'createAdditionMacroSource', link: '/technical/api/createAdditionMacroSource' },
                { text: 'createSubtractionMacroSource', link: '/technical/api/createSubtractionMacroSource' },
                { text: 'createMultiplicationMacroSource', link: '/technical/api/createMultiplicationMacroSource' },
                { text: 'createDivisionMacroSource', link: '/technical/api/createDivisionMacroSource' },
                { text: 'createShortDivisionMacroSource', link: '/technical/api/createShortDivisionMacroSource' },
                {
                  text: 'createCompositeArithmeticMacroSource',
                  link: '/technical/api/createCompositeArithmeticMacroSource',
                },
                { text: 'createAdditionGridScene', link: '/technical/api/createAdditionGridScene' },
                { text: 'createSubtractionGridScene', link: '/technical/api/createSubtractionGridScene' },
                { text: 'getSubtractionStepCount', link: '/technical/api/getSubtractionStepCount' },
                { text: 'createMultiplicationGridScene', link: '/technical/api/createMultiplicationGridScene' },
                { text: 'createDivisionGridScene', link: '/technical/api/createDivisionGridScene' },
                { text: 'createShortDivisionGridScene', link: '/technical/api/createShortDivisionGridScene' },
                { text: 'compileCalculatorMacro', link: '/technical/api/compileCalculatorMacro' },
                { text: 'resolveGridMetrics', link: '/technical/api/resolveGridMetrics' },
                { text: 'getGridPositionRect', link: '/technical/api/getGridPositionRect' },
                { text: 'getGridElementRect', link: '/technical/api/getGridElementRect' },
                { text: 'getGridTextAnchor', link: '/technical/api/getGridTextAnchor' },
                { text: 'getMultiplicationStepCount', link: '/technical/api/getMultiplicationStepCount' },
                { text: 'getDivisionPlaybackStepCount', link: '/technical/api/getDivisionPlaybackStepCount' },
                { text: 'getCompositeArithmeticStepCount', link: '/technical/api/getCompositeArithmeticStepCount' },
              ],
            },
          ],
        },
      ],
      '/gallery/': [
        { text: '加法竖式元素', link: '/gallery/加法' },
        { text: '减法竖式元素', link: '/gallery/减法' },
        { text: '乘法竖式元素', link: '/gallery/乘法' },
        { text: '除法竖式元素', link: '/gallery/除法' },
        { text: '短除法元素', link: '/gallery/短除法' },
      ],
    },
  }),
})
