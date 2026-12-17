import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'
import { mathjax } from '@mathjax/src/js/mathjax.js'
import { STATE } from '@mathjax/src/js/core/MathItem.js'
import { SerializedMmlVisitor } from '@mathjax/src/js/core/MmlTree/SerializedMmlVisitor.js'
import { TeX } from '@mathjax/src/js/input/tex.js'
import { SVG } from '@mathjax/src/js/output/svg.js'
import { CHTML } from '@mathjax/src/js/output/chtml.js'
import { liteAdaptor } from '@mathjax/src/js/adaptors/liteAdaptor.js'
import { RegisterHTMLHandler } from '@mathjax/src/js/handlers/html.js'
import * as Configuration from '@mathjax/src/js/input/tex/Configuration.js'
import * as TokenMap from '@mathjax/src/js/input/tex/TokenMap.js'
import * as TexError from '@mathjax/src/js/input/tex/TexError.js'

const output = new URL('../dist/mathjax/', import.meta.url)
const component = readFileSync(new URL('shushi-mathjax.js', output), 'utf8')
assert.ok(!component.includes('data:font/woff2'), 'MathJax 组件不应携带核心包的内嵌字体')
assert.equal(
  readFileSync(new URL('example.html', output), 'utf8'),
  readFileSync(new URL('../packages/mathjax/example.html', import.meta.url), 'utf8'),
)
// 不提供 document/window，模拟 MathJax Worker 中加载同一个发布组件。
runInNewContext(component, { MathJax: { _: { input: { tex: { Configuration, TokenMap, TexError } } } } })
const adaptor = liteAdaptor()
RegisterHTMLHandler(adaptor)
const cases = [
  ['加法进位', '\\shushi{356+278}'],
  ['乘法进位', '\\shushi{1234*56}'],
  ['减法借位', '\\shushi{1000-278}'],
  ['长除法', '\\shushi{17/5}'],
  ['短除法', '\\shushi{|48}'],
  ['网格宏', '\\shushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}'],
  ['行内公式', 'x+\\shushi{12+9}=y'],
]
// 检查计算结果和进位标记确实进入 MathJax 的内部树，而不只检查是否产生图片。
const inspection = mathjax.document('', {
  InputJax: new TeX({ packages: ['base', 'shushi'] }),
  OutputJax: new SVG(),
})
const tree = inspection.convert('\\shushi{356+278}', { end: STATE.COMPILED })
const mml = new SerializedMmlVisitor().visitTree(tree)
const values = Array.from(mml.matchAll(/<mtext[^>]*>([^<]*)<\/mtext>/g), (match) => match[1])
assert.deepEqual(values, ['3', '5', '6', '+', '2', '1', '7', '1', '8', '6', '3', '4'])
assert.equal((mml.match(/mathsize="0.42em"/g) ?? []).length, 2)
assert.match(mml, /<mspace[^>]*mathbackground=/)

for (const [name, OutputJax] of [
  ['SVG', SVG],
  ['CHTML', CHTML],
]) {
  const document = mathjax.document('', {
    InputJax: new TeX({ packages: ['base', 'shushi'] }),
    OutputJax: new OutputJax(name === 'SVG' ? { fontCache: 'local' } : {}),
  })
  for (const [label, input] of cases) {
    const node = await mathjax.handleRetriesFor(() => document.convert(input, { display: false }))
    const result = adaptor.outerHTML(node)
    assert.ok(
      !result.includes('data-mml-node="merror"') && !result.includes('<mjx-merror'),
      `${name} ${label}: ${result}`,
    )
    assert.ok(result.includes('mtext'), `${name} ${label} 缺少文字`)
  }
  const node = await mathjax.handleRetriesFor(() => document.convert('\\shushi{1/0}', { display: false }))
  assert.match(adaptor.outerHTML(node), /除数不能为 0/)
  const oversized = await mathjax.handleRetriesFor(() =>
    document.convert(`\\shushiMacro{${Array(151).fill('1').join(',')};}`, { display: false }),
  )
  assert.match(adaptor.outerHTML(oversized), /最多 150 行、150 列和 2000 个图元/)
  for (const legacy of ['\\Shushi{1+2}', '\\ShushiMacro{1,2;}']) {
    const node = await mathjax.handleRetriesFor(() => document.convert(legacy, { display: false }))
    assert.match(adaptor.outerHTML(node), /Undefined control sequence/)
  }
  console.log(`${name}: ${cases.length} 组公式、错误、大小限制和旧名称检查通过`)
}
// 下载清单继续兼容没有新附件的旧 LaTeX Release。
const release = {
  tag_name: 'latex-v1.0.0',
  html_url: 'https://example.test/release',
  assets: [
    { name: 'shushi-latex-1.0.0.zip', state: 'uploaded', browser_download_url: 'https://example.test/zip' },
    { name: 'shushi-latex-1.0.0.pdf', state: 'uploaded', browser_download_url: 'https://example.test/pdf' },
  ],
}
const resolveRelease = () =>
  JSON.parse(
    execFileSync(process.execPath, ['scripts/latest-latex-release.mjs'], {
      input: JSON.stringify(release),
      encoding: 'utf8',
    }),
  )
assert.equal(resolveRelease().mathjax, undefined)
release.assets.push({
  name: 'shushi-mathjax.js',
  state: 'uploaded',
  browser_download_url: 'https://example.test/plugin',
})
assert.equal(resolveRelease().mathjax, 'https://example.test/plugin')
console.log('独立组件在无 DOM 的 Worker 环境中加载通过；新旧 Release 下载清单通过。')
