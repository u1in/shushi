import type { MacroDocPage } from './types'

/**
 * “快速开始”分组：先让读者用简易写法跑通第一张竖式，再交代完整写法与简易写法的
 * 互相转换，最后才是逐条规则的细节。文档默认主推简易写法，完整写法作为
 * “展开形式 / 需要场景配置时的退路”出现。
 */
export const guidePages: MacroDocPage[] = [
  {
    slug: 'intro',
    title: '前言：用最少的源码排出竖式',
    navLabel: '前言',
    kicker: 'GETTING STARTED',
    group: 'guide',
    summary:
      '网格宏是一套面向竖式排版的受限声明式语言。文档默认教你“简易写法”：一行一段、逗号分格、裸文字直接写数字，只有在需要场景配置时才退回完整命令。',
    sections: [
      {
        id: 'what',
        title: '先看结果：四行源码就是一道加法竖式',
        blocks: [
          {
            type: 'paragraph',
            text: '下面这道 `356 + 278 = 634` 用四段源码就能写完。每一段以分号结束，段内用逗号分格；`LN` 表示横线，`[2,RB(1)]` 表示「2 与右下角的进位 1 同处一格」。',
          },
          {
            type: 'example',
            title: '简易写法（文档默认）',
            code: '3,5,6;\n+,[2,RB(1)],[7,RB(1)],8;\nLN;\n6,3,4;',
            note: '分号分行、逗号分格、裸文字自动当成居中文字、`[]` 表示同格、`LN` 是 `LINE` 的别名。',
          },
          {
            type: 'paragraph',
            text: '在 KaTeX、MathJax 4 和原生 LaTeX 中，可用 `\\shushiMacro{...}` 输入手写网格宏；原生 LaTeX 宏包仅支持分号行最简宏。算式入口使用 `\\shushi{...}`。',
          },
          {
            type: 'paragraph',
            text: '同一份源码展开成完整命令，就是下面这样。两者编译出的 `GridScene` 完全一致，区别只在写法长短。完整命令把每一个包裹都写出来，因此适合排查结构问题。',
          },
          {
            type: 'compare',
            leftTitle: '完整命令（显式包裹）',
            leftCode:
              'GRID(\n  ROW(MM(3), MM(5), MM(6)),\n  ROW(MM(+), CELL(MM(2), RB(1)), CELL(MM(7), RB(1)), MM(8)),\n  LINE,\n  ROW(MM(6), MM(3), MM(4))\n)',
            rightTitle: '简易写法（推荐日常使用）',
            rightCode: '3,5,6;\n+,[2,RB(1)],[7,RB(1)],8;\nLN;\n6,3,4;',
            note: '左列每个 `ROW`/`CELL`/`MM` 都在右列被省略了包裹；行、列、同格关系一一对应。',
          },
        ],
      },
      {
        id: 'why',
        title: '为什么主推简易写法',
        blocks: [
          {
            type: 'list',
            items: [
              '**更接近草稿**：一行写一行，读起来就是竖式本身，不需要在 `GRID`/`ROW` 里数括号。',
              '**减少重复**：`GRID`、`ROW`、`MM` 三层包裹在没有任何配置时都是重复信息，简易写法自动补出。',
              '**语义不变**：解析器会先把简易写法还原成完整宏，再进入同一个 AST 与编译器，渲染结果没有任何差异。',
              '**随时可退回**：需要 `columns`、`autoColor`、行内对齐这类场景配置时，按转换表展开成完整命令即可。',
            ],
          },
          {
            type: 'callout',
            tone: 'info',
            title: '宏层不计算',
            text: '网格宏只描述结构与图元。它不知道商、余数、进位或借位应该等于几，也不会替你做加法。数字算好之后，宏只负责把它们排到正确位置。',
          },
        ],
      },
      {
        id: 'rewrite',
        title: '完整版与简易版怎么互转',
        blocks: [
          {
            type: 'paragraph',
            text: '转换是机械的，只有四条规则：**外层包裹可省**（`GRID`、`ROW`）、**居中文字可省**（`MM`）、**同格可写成方括号**（`CELL` → `[]`）、**零参数宏可用别名**（`LINE` → `LN`）。反向展开只需把这四件事补回去。',
          },
          {
            type: 'table',
            columns: ['完整写法', '简易写法', '转换动作'],
            rows: [
              [
                '`GRID(..., ROW(...), LINE, ROW(...))`',
                '`1,2;LN;3,4;`',
                '删掉 `GRID`，每个 `ROW` 改成以分号结尾的一段',
              ],
              ['`ROW(MM(1), MM(2))`', '`1,2;`', '删掉 `ROW` 与 `MM`，保留逗号'],
              ['`CELL(MM(6), RB(1))`', '`[6,RB(1)]`', '`CELL(` → `[`，`)` → `]`，首项省略 `MM`'],
              ['`CELL(RB(1))`', '`[RB(1)]` 或 `RB(1)`', '没有正文时直接写图元'],
              ['`EMPTY()`', '`EMP`', '零参数宏可用别名并省略括号'],
              ['`LINE` / `LINE()`', '`LN`', '同上'],
              ['`BRACKET` / `SQUARE` / `TRIANGLE` / `ROUND`', '`BRKT` / `SQ` / `TRI` / `RND`', '输入别名'],
              ['`MT(·)`', '`MTD`', '借位点专用零参数简写'],
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            title: '记不住就看转换页',
            text: '完整的对照表、双向转换步骤、以及“哪些写法只能用完整版”，都集中在「完整版 ↔ 简易版」一页；后续每个命令页默认给简易例子，只在必须写配置时才出现完整命令。',
          },
        ],
      },
      {
        id: 'pipeline',
        title: '从源码到画面',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: '录入源码', text: '写 `3,5,6;` 这样的一行一段，或写完整的 `GRID(...)`。' },
              {
                title: '解析与还原',
                text: '`parseMacro` 把简易写法还原成完整宏：补 `GRID`、补 `ROW`、补 `MM`、展开 `[]`、替换 `LN`/`EMP`/`BRKT` 等别名。',
              },
              {
                title: '编译为场景',
                text: '`compileMacro` 推导列数、对齐每一行、展开短除法阶梯，输出统一的 `GridScene`。',
              },
              { title: '渲染', text: 'DOM/CSS 与 SVG 渲染器消费同一份场景，宏层不关心最终用哪种渲染。' },
            ],
          },
          {
            type: 'code',
            title: '编译链路',
            code: '简易源码或完整源码 → 宏 AST → 归一化网格结构 → GridScene → DOM/CSS 或 SVG',
          },
        ],
      },
      {
        id: 'reading',
        title: '接下来的阅读顺序',
        blocks: [
          {
            type: 'cards',
            items: [
              {
                title: '基础语法规则',
                text: '简易写法的五条规则、引号边界与写法速查。',
                to: '/macro-rules/syntax',
              },
              {
                title: '完整版 ↔ 简易版',
                text: '一页看懂两套写法的对照、转换步骤和完整版的适用场景。',
                to: '/macro-rules/rewrite',
              },
              {
                title: '结构宏命令',
                text: 'GRID、ROW、CELL、LINE 等结构命令的完整规则；示例默认用简易写法。',
                to: '/macro-rules/grid',
              },
              {
                title: '方位与符号宏',
                text: '九宫格定位、进位与借位标记、小数点、删除线与边框。',
                to: '/macro-rules/lt',
              },
              {
                title: '录入示例',
                text: '加法、乘法、短除法、长除法的成品源码。',
                to: '/macro-rules/examples',
              },
              {
                title: '注意事项',
                text: '高频陷阱、错误信息对照表与提交前检查清单。',
                to: '/macro-rules/cautions',
              },
              {
                title: 'API 文档',
                text: '在代码里调用 shushi、compileMacro 和渲染器，而不是手写宏源码。',
                to: '/macro-api/shushi',
              },
            ],
          },
        ],
      },
      {
        id: 'conventions',
        title: '文档约定与能力边界',
        blocks: [
          {
            type: 'table',
            columns: ['写法', '含义'],
            rows: [
              ['`简易写法`', '文档默认示例形态：分号行、裸文字、`[]`、`LN`/`EMP`/`BRKT` 等别名。'],
              ['`完整写法`', '显式写出 `GRID`、`ROW`、`CELL`、`MM`；需要场景配置或排查结构时使用。'],
              ['`必填 / 可选`', '参数表标注必填的项缺失会直接报错；可选参数省略时使用默认值。'],
              ['`KV(key, value)`', '宏的配置项；键的可用范围由宿主宏决定，重复设置同一个键会报错。'],
            ],
          },
          {
            type: 'list',
            items: [
              '文档中的代码块默认是**完整、可编译**的源码，可以直接粘贴运行。',
              '自动配色默认关闭，手写的 `STYLE` 会生效。要使用配色主题，可显式开启 `autoColor` 或在编译时传入 `colorTheme`。',
              '宏源码里没有注释语法，`//` 与 `/* */` 都不是合法注释。',
            ],
          },
          {
            type: 'callout',
            tone: 'warn',
            title: '不要写入渲染细节',
            text: '宏层不应出现 DOM 节点、CSS 类名、SVG 路径或像素坐标。需要新的视觉语义时，优先扩展 GridScene 的图元或语义样式 token。',
          },
        ],
      },
    ],
  },
  {
    slug: 'syntax',
    title: '基础语法规则',
    navLabel: '基础语法规则',
    kicker: 'LANGUAGE BASICS',
    group: 'guide',
    summary:
      '简易写法只有五条规则：分号分行、逗号分格、裸文字自动居中、方括号表示同格、零参数宏可用别名。掌握这五条就能写完整道竖式。',
    sections: [
      {
        id: 'rules',
        title: '五条规则写完整道竖式',
        blocks: [
          {
            type: 'table',
            columns: ['规则', '写法', '展开后'],
            rows: [
              ['① 分号分行', '`3,5,6;`', '`ROW(MM(3), MM(5), MM(6))`'],
              ['② 逗号分格', '`3,5,6`', '同一行里的三个单元格'],
              ['③ 裸文字自动居中', '`+`、`5`、`×`', '`MM(+)`、`MM(5)`、`MM(×)`'],
              ['④ 方括号表示同格', '`[6,RB(1)]`', '`CELL(MM(6), RB(1))`'],
              ['⑤ 零参数宏用别名', '`LN`、`EMP`、`BRKT`', '`LINE`、`EMPTY`、`BRACKET`'],
            ],
          },
          {
            type: 'code',
            title: '五条规则合用',
            code: '3,5,6;\n+,[2,RB(1)],[7,RB(1)],8;\nLN;\n6,3,4;',
          },
          {
            type: 'paragraph',
            text: '最后一段末尾的分号可以省略：`6,3,4` 与 `6,3,4;` 等价。除此之外，分号与其他符号的位置都有明确边界，见下一条。',
          },
        ],
      },
      {
        id: 'boundaries',
        title: '分号只在顶层，括号内一律用逗号',
        blocks: [
          {
            type: 'paragraph',
            text: '分号是“一行结束”的顶层分隔符，圆括号和方括号内部只允许逗号。这条边界决定了简易写法能省什么、不能省什么。',
          },
          {
            type: 'table',
            columns: ['位置', '允许的分隔符', '结果'],
            rows: [
              ['顶层、用分号', '分号分行、逗号分格', '自动补出 `ROW` 与隐式 `GRID`'],
              ['顶层、不用分号', '逗号', '只能写完整宏，例如 `ROW(...), LINE, ROW(...)`'],
              ['括号 / 方括号内部', '逗号', '普通参数列表，出现分号会报错'],
            ],
          },
          {
            type: 'callout',
            tone: 'danger',
            title: '括号里不能出现分号',
            text: '`GRID(ROW(MM(5)); ROW(MM(6)))` 会报错。括号内部必须用逗号；分号只属于顶层简写。',
          },
        ],
      },
      {
        id: 'text',
        title: '裸文字、数字与引号',
        blocks: [
          {
            type: 'paragraph',
            text: '在分号行里，裸文字会被自动当成居中文字；写完整命令时，位置的第一个参数同样可以省略 `MM`。当文字包含逗号、圆括号、双引号、方括号或空格时，必须用双引号包裹。',
          },
          {
            type: 'table',
            columns: ['内容', '写法', '说明'],
            rows: [
              ['单个数字或运算符', '`5`、`+`、`×`', '裸文字会一直读到分隔符为止。'],
              ['带空格的文字', '`"第 1 行"`', '空格不是分隔符时也必须加引号。'],
              ['包含括号或逗号', '`"(5, 6)"`', '不加引号会被解析成宏结构。'],
              ['包含方括号', '`"[5]"`', '`[]` 是保留的同格简写语法。'],
              ['引号或反斜杠', '`"\\""`', '反斜杠转义下一个字符。'],
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            title: '引号不会显示在画面上',
            text: '双引号只用于界定文字边界；引号内的反斜杠可以转义引号或反斜杠，其余字符按原样保留。',
          },
        ],
      },
      {
        id: 'when-full',
        title: '什么时候必须写完整版',
        blocks: [
          {
            type: 'paragraph',
            text: '简易写法省掉的只是包裹，不提供配置入口。下面三类需求必须展开成完整命令；这也是文档里少数保留完整示例的地方。',
          },
          {
            type: 'list',
            items: [
              '**场景配置**：`columns`、`unitWidth`、`showGrid`、`autoColor`、`lineSpan` 等只能写在显式 `GRID(...)` 里。',
              '**行内对齐**：需要 `KV(align, left)` 时必须写 `ROW(..., KV(align, left))`。',
              '**混用边界**：显式 `GRID(...)` 不能与顶层分号行混写，否则会得到嵌套 `GRID` 或非法子节点。',
            ],
          },
          {
            type: 'code',
            title: '需要列数与左对齐时：只能写完整版',
            code: 'GRID(\n  KV(columns, 4),\n  ROW(MM(1), MM(2), KV(align, left)),\n  LINE,\n  ROW(MM(3), MM(4))\n)',
          },
          {
            type: 'code',
            title: '没有配置时：简易写法就够了',
            code: '1,2;\nLN;\n3,4;',
          },
          {
            type: 'paragraph',
            text: '两段源码的结构逐项对应，区别是上例多了 `KV(columns, 4)` 与 `KV(align, left)`；这两个配置无法在简易写法里表达。',
          },
        ],
      },
      {
        id: 'cheatsheet',
        title: '简易写法速查',
        blocks: [
          {
            type: 'table',
            columns: ['写这个', '含义', '完整等价'],
            rows: [
              ['`1,2;`', '一行两格', '`ROW(MM(1), MM(2))`'],
              ['`LN;`', '在上一行下方画横线', '`LINE`'],
              ['`[6,RB(1)]`', '6 与右下角 1 同格', '`CELL(MM(6), RB(1))`'],
              ['`[5,MTD]`', '5 与顶部借位点同格', '`CELL(MM(5), MT(·))`'],
              ['`[8,DOT]`', '8 与小数点同格', '`CELL(MM(8), DOT)`'],
              ['`EMP`', '空一格', '`EMPTY()`'],
              ['`BRKT`', '厂字弯独占一格', '`BRACKET`'],
              ['`SQ` / `TRI` / `RND`', '方框 / 三角 / 圆形符号', '`SQUARE` / `TRIANGLE` / `ROUND`'],
              ['`2,DIV,VALUE(60);`', '短除法一步', '`ROW(MM(2), DIV, VALUE(60))`'],
              ['`[8,TBD]`', '8 与上边框同格', '`CELL(MM(8), TBD())`'],
            ],
          },
          {
            type: 'paragraph',
            text: '速查表只覆盖最常用写法；每个命令的完整参数、配置与错误信息在对应页面，示例同样以简易写法为主。',
          },
        ],
      },
      {
        id: 'errors',
        title: '常见写法错误',
        blocks: [
          {
            type: 'table',
            columns: ['错误写法', '原因', '修正'],
            rows: [
              ['`GRID(ROW(MM(5)); ROW(MM(6)))`', '括号内使用了分号。', '改成逗号：`GRID(ROW(MM(5)), ROW(MM(6)))`。'],
              ['`5,6`（无分号）', '没有触发分行，裸文字不能作为 GRID 子项。', '行末补分号，或写 `ROW(MM(5), MM(6))`。'],
              ['`MM`', '需要参数的宏省略了括号。', '写成 `MM(5)`。'],
              ['`[5, 1]`', '方括号只有首项能省略 `MM`。', '写成 `[5, MM(1)]` 或 `[5, RB(1)]`。'],
              [
                '`GRID(KV(columns, 1), ROW(MM(5), MM(6)))`',
                '显式列数小于最长行。',
                '把 `columns` 改为至少 2，或删除该配置。',
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'rewrite',
    title: '完整版 ↔ 简易版：对照与转换',
    navLabel: '完整版 ↔ 简易版',
    kicker: 'LANGUAGE BASICS · REWRITE',
    group: 'guide',
    summary:
      '两套写法描述同一棵语法树。这一页给出完整映射表、双向转换步骤，以及简易写法表达不了、必须回到完整版的三种情况。',
    sections: [
      {
        id: 'mapping',
        title: '一层一层对照',
        blocks: [
          {
            type: 'paragraph',
            text: '完整写法是“每层都显式”，简易写法是“默认层都省略”。下面按结构从外到内列出映射；右侧不是新语法，只是同一节点的短写。',
          },
          {
            type: 'table',
            columns: ['层级', '完整写法', '简易写法', '省略了什么'],
            rows: [
              ['根节点', '`GRID(...)`', '不写', '隐式 `GRID`，自动包住所有分号段'],
              ['行', '`ROW(MM(1), MM(2))`', '`1,2;`', '`ROW` 包裹与末尾分号'],
              ['单元格', '`CELL(MM(6), RB(1))`', '`[6,RB(1)]`', '`CELL(` 与首项 `MM`'],
              ['居中文字', '`MM(6)`', '`6`', '`MM` 包裹'],
              ['空位', '`EMPTY()`', '`EMP`', '空括号与全名'],
              ['横线', '`LINE`', '`LN`', '全名与空括号'],
              ['厂字弯', '`BRACKET`', '`BRKT`', '全名'],
              ['固定符号', '`SQUARE` / `TRIANGLE` / `ROUND`', '`SQ` / `TRI` / `RND`', '全名'],
              ['借位点', '`MT(·)`', '`MTD`', '参数与全名'],
            ],
          },
          {
            type: 'callout',
            tone: 'info',
            title: '这些不是语法糖',
            text: '九宫格定位（`LT`…`RBL`）、`DOT`、`STRIKE`、`STRIKEDOT`、边框宏都有固定锚点或图元，不是纯写法改写。它们有自己的页面，简易写法里只是可以和数字放进同一个方括号。',
          },
        ],
      },
      {
        id: 'to-sugar',
        title: '从完整版压缩成简易版',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                title: '确认不需要场景配置',
                text: '源码里没有 `KV(columns, ...)`、`KV(autoColor, ...)`、`KV(align, ...)` 这类配置。',
              },
              { title: '删掉最外层 GRID', text: '把 `GRID(` 与配对的 `)` 去掉，子项变成顶层序列。' },
              { title: '每个 ROW 改成一行', text: '去掉 `ROW(` 与 `)`，在行末补分号；行内逗号保留。' },
              { title: '裸文字去掉 MM', text: '`MM(6)` 写成 `6`；运算符也可以裸写，`MM(×)` 写成 `×`。' },
              {
                title: '同格改成方括号',
                text: '`CELL(MM(6), RB(1))` 写成 `[6,RB(1)]`；没有正文时写 `[RB(1)]`，只有一个图元时可直接写 `RB(1)`。',
              },
              {
                title: '零参数宏换别名',
                text: '`LINE` → `LN`，`EMPTY()` → `EMP`，`BRACKET` → `BRKT`，并按需改用 `SQ`/`TRI`/`RND`。',
              },
            ],
          },
          {
            type: 'compare',
            leftTitle: '完整版',
            leftCode:
              'GRID(\n  ROW(MM(2), DIV, VALUE(60)),\n  ROW(MM(2), DIV, VALUE(30)),\n  ROW(MM(3), DIV, VALUE(15)),\n  ROW(VALUE(5))\n)',
            rightTitle: '简易版',
            rightCode: '2,DIV,VALUE(60);\n2,DIV,VALUE(30);\n3,DIV,VALUE(15);\nVALUE(5);',
            note: '短除法同样适用：`DIV` 与 `VALUE` 保持不变，只去掉 `GRID`、`ROW` 与除数格的 `MM`。',
          },
        ],
      },
      {
        id: 'to-full',
        title: '从简易版展开成完整版',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: '每个分号段包成 ROW', text: '`1,2;` → `ROW(MM(1), MM(2))`；单独的 `LN;` 段保持 `LINE`。' },
              { title: '裸文字补 MM', text: '行内每个裸文字与数字包成 `MM(...)`。' },
              { title: '方括号展开为 CELL', text: '`[6,RB(1)]` → `CELL(MM(6), RB(1))`；首项本身就是宏时不再补 `MM`。' },
              {
                title: '别名还原',
                text: '`LN` → `LINE`，`EMP` → `EMPTY`，`BRKT` → `BRACKET`，`SQ`/`TRI`/`RND` 还原为全名。',
              },
              { title: '整体包进 GRID', text: '所有行与横线放进 `GRID(...)`；需要配置时在这一层补 `KV`。' },
            ],
          },
          {
            type: 'paragraph',
            text: '手写展开容易漏层，代码里可以交给 `completeMacro`：它会把隐式 `GRID`、`ROW`、`MM`、别名与方括号全部展开成显式完整写法，输出可以继续用 `formatMacro` 加缩进阅读。',
          },
          {
            type: 'code',
            title: '完整版与简易版的互相转换',
            language: 'typescript',
            code: "import { completeMacro, formatMacro, minifyMacro } from '@u1in/shushi-core'\n\n// 简易版 → 完整版\nconst full = formatMacro(completeMacro('3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;'))\n\n// 完整版 → 最简版\nconst sugar = minifyMacro(full)",
          },
        ],
      },
      {
        id: 'limits',
        title: '简易版表达不了的三种情况',
        blocks: [
          {
            type: 'table',
            columns: ['需求', '为什么不行', '写法'],
            rows: [
              [
                '场景配置（列数、尺寸、辅助网格、自动配色、横线跨度）',
                '隐式 `GRID` 没有配置入口',
                '显式 `GRID(KV(columns, 4), ROW(...), LINE, ROW(...))`',
              ],
              ['行内左对齐', '简易写法的每一行固定右对齐', '`ROW(MM(1), MM(2), KV(align, left))`'],
              [
                '跨列单元格以外的行级结构',
                '简易写法没有行级参数',
                '把该行写成完整 `ROW(...)`，其余行仍可用完整 `GRID` 组织',
              ],
            ],
          },
          {
            type: 'callout',
            tone: 'danger',
            title: '不要混写显式 GRID 与分号行',
            text: '`GRID(ROW(MM(5))); ROW(MM(6));` 会尝试把 `GRID` 和 `ROW` 一起包进新的隐式 `GRID`，最终报错。要么整份源码用简易写法，要么整份展开成完整写法。',
          },
        ],
      },
      {
        id: 'examples',
        title: '三道竖式的两种写法',
        blocks: [
          {
            type: 'compare',
            leftTitle: '加法 · 完整版',
            leftCode:
              'GRID(\n  ROW(MM(3), MM(5), MM(6)),\n  ROW(MM(+), CELL(MM(2), RB(1)), CELL(MM(7), RB(1)), MM(8)),\n  LINE,\n  ROW(MM(6), MM(3), MM(4))\n)',
            rightTitle: '加法 · 简易版',
            rightCode: '3,5,6;\n+,[2,RB(1)],[7,RB(1)],8;\nLN;\n6,3,4;',
            note: '进位点落在数字格右下角，用方括号表达同格。',
          },
          {
            type: 'compare',
            leftTitle: '减法 · 完整版',
            leftCode:
              'GRID(\n  ROW(CELL(MM(3), MTD), CELL(MM(5), MTD), MM(6)),\n  ROW(MM(−), MM(2), MM(7), MM(8)),\n  LINE,\n  ROW(MM(7), MM(8))\n)',
            rightTitle: '减法 · 简易版',
            rightCode: '[3,MTD],[5,MTD],6;\n−,2,7,8;\nLN;\n7,8;',
            note: '借位点用零参数宏 `MTD`（等价 `MT(·)`），与数字写进同一个方括号。',
          },
          {
            type: 'compare',
            leftTitle: '长除法 · 完整版',
            leftCode:
              'GRID(\n  ROW(MM(4), MM(0), CELL(MM(9), DOT), MM(2)),\n  ROW(MM(2), MM(5), BRACKET, MM(1), MM(0), MM(2), MM(3), CELL(MM(0), DOT), MM(0))\n)',
            rightTitle: '长除法 · 简易版',
            rightCode: '4,0,[9,DOT],2;\n2,5,BRKT,1,0,2,3,[0,DOT],0;',
            note: '`BRKT` 是 `BRACKET` 的别名，独占一格并自动生成厂字横。',
          },
        ],
      },
      {
        id: 'checklist',
        title: '转换后的自查清单',
        blocks: [
          {
            type: 'list',
            items: [
              '行数是否一致？普通分号段的数量应等于原 `ROW` 数量，`LN` 段不算行。',
              '列数是否一致？最长分号行的格子数应等于原网格的列跨度。',
              '同格关系是否保留？原本在 `CELL` 里的图元，转换后必须仍在同一个方括号里。',
              '横线位置是否保留？`LINE` 只能贴在它前面那一行的下边缘。',
              '是否混用了显式 `GRID` 与分号行？',
              '需要配置的源码是否仍然保留了完整写法？',
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            title: '等价的标准',
            text: '等价指编译出的 `GridScene` 在列、行、图元、位置与文字上完全一致。只把数字写对、横线跨度或同格关系不同，都不算等价。',
          },
        ],
      },
    ],
  },
]
