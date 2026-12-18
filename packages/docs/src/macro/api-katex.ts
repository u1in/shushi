import type { MacroDocPage } from './types'

export const katexApiPage: MacroDocPage = {
  slug: 'createKatexMacros',
  title: 'createKatexMacros',
  navLabel: 'createKatexMacros',
  kicker: 'API · KATEX',
  group: 'api',
  apiTier: 'common',
  summary: '为 KaTeX 注册算式与最简宏入口，让竖式和普通公式一起排版。',
  sections: [
    {
      id: 'name',
      title: '名称',
      blocks: [{ type: 'paragraph', text: '`createKatexMacros()` 创建 KaTeX 可用的 Shushi 宏表。' }],
    },
    {
      id: 'example',
      title: '例子',
      blocks: [
        {
          type: 'paragraph',
          text: '在应用中运行 `npm install katex @u1in/shushi-core` 安装依赖。已有 KaTeX 的应用只需安装或更新 `@u1in/shushi-core`。',
        },
        {
          type: 'code',
          language: 'typescript',
          title: '在 KaTeX 中渲染算式和最简宏',
          code: `import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import 'katex/dist/katex.min.css'

const macros = createKatexMacros()
const formula = String.raw\`\\shushi{356+278} = \\shushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}\`

// 浏览器用 katex.render，SSR 可把公式渲染为 HTML。
const html = katex.renderToString(formula, { macros, displayMode: true })
console.log(html)`,
        },
      ],
    },
    {
      id: 'purpose',
      title: '作用',
      blocks: [
        {
          type: 'paragraph',
          text: '`\\shushi` 调用算式入口，`\\shushiMacro` 编译手写宏。两者都使用网格中的数位、标记和线条生成 KaTeX 公式，可以在同一公式中出现多次。',
        },
      ],
    },
    {
      id: 'signature',
      title: '函数签名和属性说明',
      blocks: [
        {
          type: 'code',
          language: 'typescript',
          code: `declare const createKatexMacros: () => Record<
  '\\\\shushi' | '\\\\shushiMacro',
  (context: object) => string
>`,
        },
        {
          type: 'table',
          columns: ['命令', '输入'],
          rows: [
            ['`\\shushi{算式}`', '使用 `shushi()` 支持的算式。长除法默认最多五位小数。'],
            ['`\\shushi[division=remainder]{17/5}`', '长除法输出整数商和余数。'],
            ['`\\shushi[max-decimal-digits=3]{1/3}`', '将本次长除法的小数位数上限设为三。'],
            ['`\\shushiMacro{源码}`', '使用 Shushi 网格宏源码。TeX 保留字符按 TeX 规则转义，例如 `\\%`。'],
          ],
        },
      ],
    },
    {
      id: 'cautions',
      title: '注意事项',
      blocks: [
        {
          type: 'list',
          items: [
            '应用需安装 KaTeX 并把宏表传入 `macros`。可使用 `render`、`renderToString` 或 auto-render。在浏览器加载 KaTeX 的 CSS。',
            '公式使用 KaTeX 字体和字号。厂字弯和斜删除线用短线段近似。接入时可沿用 KaTeX 默认的 `trust: false`。',
            '算式或宏源码无效时会抛出 Shushi 错误。升级 KaTeX 后应复验宏，因为函数宏的取参接口由 KaTeX 提供。',
          ],
        },
      ],
    },
  ],
}

export const katexRendererApiPage: MacroDocPage = {
  slug: 'renderKatexGrid',
  title: 'renderKatexGrid',
  navLabel: 'renderKatexGrid',
  kicker: 'API · KATEX',
  group: 'api',
  apiTier: 'advanced',
  summary: '把已有 GridScene 转为 KaTeX 公式源码。',
  sections: [
    { id: 'name', title: '名称', blocks: [{ type: 'paragraph', text: '`renderKatexGrid(scene)` 渲染网格场景。' }] },
    {
      id: 'example',
      title: '例子',
      blocks: [
        {
          type: 'code',
          language: 'typescript',
          code: `import katex from 'katex'
import { compileMacro, renderKatexGrid } from '@u1in/shushi-core'

// 网格源码先编译为场景，再交给 KaTeX。
const scene = compileMacro('1,2;+ ,3;LN;1,5;')
const html = katex.renderToString(renderKatexGrid(scene))
console.log(html)`,
        },
      ],
    },
    {
      id: 'purpose',
      title: '作用',
      blocks: [
        { type: 'paragraph', text: '输出可与普通公式混排的 KaTeX 源码；一般公式调用优先使用 `createKatexMacros()`。' },
      ],
    },
    {
      id: 'signature',
      title: '函数签名和属性说明',
      blocks: [
        { type: 'code', language: 'typescript', code: 'declare const renderKatexGrid: (scene: GridScene) => string' },
      ],
    },
    {
      id: 'cautions',
      title: '注意事项',
      blocks: [
        {
          type: 'paragraph',
          text: '使用 KaTeX 字体和字号；斜线及厂字弯通过短线段近似，不支持的 CSS 颜色继承公式颜色。',
        },
      ],
    },
  ],
}
