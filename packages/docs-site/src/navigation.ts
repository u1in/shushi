/** 文档站导航与场景入口的共享来源，供 VuePress 配置和首页组件共同消费。 */

export interface DocNavLink {
  text: string
  link: string
}

export interface DocScenarioItem {
  label: string
  link: string
}

export interface DocScenarioGroup {
  title: string
  overview: DocNavLink
  items: DocScenarioItem[]
}

export const docCategories: DocNavLink[] = [
  { text: '教程', link: '/tutorials/' },
  { text: '操作指南', link: '/guides/' },
  { text: '参考', link: '/reference/' },
  { text: '解释', link: '/explain/' },
  { text: '更新日志', link: '/更新日志' },
]

export const docNavbar: DocNavLink[] = [...docCategories, { text: '项目主页', link: 'https://u1in.github.io/shushi/' }]

export const docHeroActions = [
  { text: '开始教程', link: '/tutorials/', type: 'default' },
  { text: '操作指南', link: '/guides/', type: 'default' },
  { text: '参考', link: '/reference/', type: 'default' },
  { text: '解释', link: '/explain/', type: 'default' },
]

export const docScenarios: DocScenarioGroup[] = [
  {
    title: '教程',
    overview: { text: '全部教程', link: '/tutorials/' },
    items: [
      { label: '在 Overleaf / LaTeX 中排版竖式', link: '/latex' },
      { label: '在网页或 Node.js 中生成竖式', link: '/tutorials/web-api' },
      { label: '在 KaTeX 公式中输入竖式', link: '/katex' },
      { label: '在 MathJax 网页中输入竖式', link: '/tutorials/mathjax' },
      { label: '用 CLI 将宏导出为图片', link: '/tutorials/cli' },
    ],
  },
  {
    title: '操作指南',
    overview: { text: '全部操作指南', link: '/guides/' },
    items: [
      { label: '获取过程数据并播放运算步骤', link: '/guides/step-playback' },
      { label: '常见问题与排查', link: '/guides/troubleshooting' },
    ],
  },
  {
    title: '参考',
    overview: { text: '进入参考总览', link: '/reference/' },
    items: [
      { label: 'API 参考', link: '/technical/api/shushi' },
      { label: '宏语言参考', link: '/macro/快速开始' },
      { label: '原生 LaTeX 宏包参考', link: '/reference/latex-package' },
      { label: '图例文档', link: '/gallery/加法' },
    ],
  },
  {
    title: '解释',
    overview: { text: '全部解释', link: '/explain/' },
    items: [
      { label: '一条竖式怎样从输入到画面', link: '/explain/architecture' },
      { label: 'LaTeX 与 API 为什么并存', link: '/explain/outlets' },
    ],
  },
]

const tutorialGroup = {
  text: '教程',
  collapsible: false,
  children: [
    { text: '教程总览', link: '/tutorials/' },
    { text: '原生 LaTeX 教程', link: '/latex' },
    { text: '网页与 Node.js 教程', link: '/tutorials/web-api' },
    { text: 'KaTeX 教程', link: '/katex' },
    { text: 'MathJax 网页教程', link: '/tutorials/mathjax' },
    { text: 'CLI 图片导出教程', link: '/tutorials/cli' },
  ],
}

const guideGroup = {
  text: '操作指南',
  collapsible: false,
  children: [
    { text: '操作指南总览', link: '/guides/' },
    { text: '将宏导出为 SVG 或 PNG', link: '/guides/macro-image' },
    { text: '获取过程数据并播放步骤', link: '/guides/step-playback' },
    { text: '常见问题与排查', link: '/guides/troubleshooting' },
  ],
}

const explainGroup = {
  text: '解释',
  collapsible: false,
  children: [
    { text: '解释总览', link: '/explain/' },
    { text: '一条竖式怎样从输入到画面', link: '/explain/architecture' },
    { text: 'LaTeX 与 API 为什么并存', link: '/explain/outlets' },
  ],
}

const macroGroups = [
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
    collapsible: true,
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
    collapsible: true,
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
    collapsible: true,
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
    collapsible: true,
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
    collapsible: true,
    children: [
      { text: '顶层分号行', link: '/macro/sugar/顶层分号行' },
      { text: '方括号 CELL 简写', link: '/macro/sugar/方括号CELL简写' },
      { text: '零参数省略', link: '/macro/sugar/零参数省略' },
    ],
  },
  {
    text: '示例与排错',
    collapsible: true,
    children: [
      { text: '录入示例', link: '/macro/录入示例' },
      { text: '注意事项', link: '/macro/注意事项' },
    ],
  },
]

const commonApiLinks = [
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
  { text: 'createKatexMacros', link: '/technical/api/createKatexMacros' },
  { text: 'renderSvgString', link: '/technical/api/renderSvgString' },
  { text: 'GridScene', link: '/technical/api/GridScene' },
  { text: 'extractVisibleTextRows', link: '/technical/api/extractVisibleTextRows' },
]

const advancedApiLinks = [
  { text: 'renderKatexGrid', link: '/technical/api/renderKatexGrid' },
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
  { text: 'createCompositeArithmeticMacroSource', link: '/technical/api/createCompositeArithmeticMacroSource' },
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
]

const galleryLinks = [
  { text: '加法竖式元素', link: '/gallery/加法' },
  { text: '减法竖式元素', link: '/gallery/减法' },
  { text: '乘法竖式元素', link: '/gallery/乘法' },
  { text: '除法竖式元素', link: '/gallery/除法' },
  { text: '短除法元素', link: '/gallery/短除法' },
]

/** 参考区共用同一棵可展开的导航树：参考 → API 参考 / 宏语言参考 / 图例文档 → 具体页面。 */
const referenceGroup = () => ({
  text: '参考',
  collapsible: false,
  children: [
    { text: '参考总览', link: '/reference/' },
    {
      text: 'API 参考',
      link: '/technical/api/shushi',
      collapsible: true,
      children: [
        { text: '主题与渲染外观', link: '/technical/colorTheme主题' },
        {
          text: '常用 API',
          collapsible: true,
          children: commonApiLinks,
        },
        {
          text: '高级 API',
          collapsible: true,
          children: advancedApiLinks,
        },
      ],
    },
    {
      text: '宏语言参考',
      link: '/macro/快速开始',
      collapsible: true,
      children: macroGroups,
    },
    { text: 'KaTeX 宏命令参考', link: '/reference/katex-commands' },
    { text: '原生 LaTeX 宏包参考', link: '/reference/latex-package' },
    {
      text: '图例文档',
      link: '/gallery/加法',
      collapsible: true,
      children: galleryLinks,
    },
  ],
})

/** 顶部导航负责一级栏目切换；侧边栏只展示当前区域导航，不重复一级栏目。 */
export const createDocSidebar = () => ({
  '/': [tutorialGroup],
  '/guides/': [guideGroup],
  '/explain/': [explainGroup],
  '/reference/': [referenceGroup()],
  '/technical/': [referenceGroup()],
  '/macro/': [referenceGroup()],
  '/gallery/': [referenceGroup()],
})
