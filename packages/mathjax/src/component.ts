/** MathJax 4 TeX 组件：将统一 GridScene 转为 MathJax 自己的 MathML 节点。 */
import { shushi } from '../../core/src/vertical-arithmetic'
import { compileMacro } from '@u1in/shushi-macro'
import { getGridElementRect, getGridTextAnchor, resolveGridMetrics, type GridScene } from '@u1in/shushi-grid'
import type TexParser from '@mathjax/src/js/input/tex/TexParser.js'
import type { ParseMethod } from '@mathjax/src/js/input/tex/Types.js'
import type { MmlNode } from '@mathjax/src/js/core/MmlTree/MmlNode.js'

// 组件必须使用宿主已加载的 MathJax，而不是打包第二份解析器。
type MathJaxRuntime = {
  _: {
    input: {
      tex: {
        Configuration: typeof import('@mathjax/src/js/input/tex/Configuration.js')
        TokenMap: typeof import('@mathjax/src/js/input/tex/TokenMap.js')
        TexError: typeof import('@mathjax/src/js/input/tex/TexError.js')
      }
    }
  }
}
const runtime = (globalThis as typeof globalThis & { MathJax: MathJaxRuntime }).MathJax
const { Configuration } = runtime._.input.tex.Configuration
const { CommandMap } = runtime._.input.tex.TokenMap
const TexError = runtime._.input.tex.TexError.default

/** 保留网格坐标、语义颜色和字符位置；曲线用微小矩形近似，兼容 SVG 和 CHTML 输出。 */
const createSceneNode = (parser: TexParser, scene: GridScene): MmlNode => {
  const metrics = resolveGridMetrics(scene)
  if (scene.elements.length > 2000 || scene.columns.length > 150 || scene.rows.length > 150) {
    throw new Error('竖式超过 MathJax 插件的大小限制（最多 150 行、150 列和 2000 个图元）。')
  }
  const unit = scene.fontSize
  const em = (value: number): string => `${Number((value / unit).toFixed(5))}em`
  const positioned = (child: MmlNode, x: number, y: number): MmlNode =>
    parser.create('node', 'mpadded', [child], {
      width: '0',
      height: '0',
      depth: '0',
      lspace: em(x),
      voffset: em(metrics.height / 2 - y),
    }) as MmlNode
  const rect = (x: number, y: number, width: number, height: number, color: string): MmlNode[] => {
    if (width <= 0 || height <= 0) return []
    const node = parser.create('node', 'mspace', [], {
      width: em(width),
      height: em(height),
      depth: '0',
      mathbackground: color,
    }) as MmlNode
    return [positioned(node, x, y + height)]
  }
  const stroke = (x1: number, y1: number, x2: number, y2: number, thickness: number, color: string): MmlNode[] => {
    if (Math.abs(y2 - y1) < 0.0001) {
      return rect(Math.min(x1, x2), y1 - thickness / 2, Math.abs(x2 - x1), thickness, color)
    }
    if (Math.abs(x2 - x1) < 0.0001) {
      return rect(x1 - thickness / 2, Math.min(y1, y2), thickness, Math.abs(y2 - y1), color)
    }
    // 网格可自定义尺寸，限制曲线拆分数量以避免超大场景冻结公式渲染。
    const count = Math.min(1024, Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.2)))
    const nodes: MmlNode[] = []
    for (let index = 0; index <= count; index += 1) {
      const fraction = index / count
      nodes.push(
        ...rect(
          x1 + (x2 - x1) * fraction - thickness / 2,
          y1 + (y2 - y1) * fraction - thickness / 2,
          thickness,
          thickness,
          color,
        ),
      )
    }
    return nodes
  }
  const layers: MmlNode[] = []
  const elements = [
    ...scene.elements.filter((element) => element.content.kind !== 'text'),
    ...scene.elements.filter((element) => element.content.kind === 'text'),
  ]
  for (const element of elements) {
    const content = element.content
    const position = element.position
    const box = getGridElementRect(element, metrics)
    if (content.kind === 'text') {
      const anchor = getGridTextAnchor(
        box,
        content.horizontalAlign ?? scene.textHorizontalAlign,
        content.verticalAlign ?? scene.textVerticalAlign,
      )
      const ratio = content.fontSizeRatio ?? 1
      const token = parser.create(
        'token',
        'mtext',
        { mathcolor: content.color ?? '#172033', mathsize: `${ratio}em` },
        content.text,
      ) as MmlNode
      const shift =
        anchor.horizontalAlign === 'left' ? '0' : anchor.horizontalAlign === 'right' ? '-1width' : '-0.5width'
      const aligned = parser.create('node', 'mpadded', [token], { width: '0', lspace: shift }) as MmlNode
      // 数字、标点和运算符的基线以 MathJax 默认字体校准；自定义字体可能存在细微偏差。
      const baselineFactor = content.text === '.' ? 0.023 : /^[0-9]+$/.test(content.text) ? 0.295 : 0.22
      const correction = anchor.verticalAlign === 'top' ? -0.28 : anchor.verticalAlign === 'bottom' ? 0.28 : 0
      layers.push(positioned(aligned, anchor.x, anchor.y + scene.fontSize * ratio * (baselineFactor + correction)))
    } else if (content.kind === 'line') {
      if (position.kind !== 'edge') throw new Error('直线必须位于网格边缘。')
      layers.push(
        ...stroke(
          box.left,
          box.top,
          box.left + box.width,
          box.top + box.height,
          content.thickness ?? 2,
          content.color ?? '#4a5f78',
        ),
      )
    } else if (content.kind === 'corner') {
      if (position.kind !== 'cell' || content.corner !== 'bottomRight') throw new Error('不支持此网格弯角。')
      const right = box.left + box.width
      const bottom = box.top + box.height
      const radius = Math.min(box.width, box.height) * content.radiusRatio
      const thickness = content.thickness ?? 2
      const color = content.color ?? '#4a5f78'
      layers.push(...stroke(box.left, bottom, right - radius, bottom, thickness, color))
      let previous = { x: right - radius, y: bottom }
      for (let index = 1; index <= 24; index += 1) {
        const t = index / 24
        const inverse = 1 - t
        const next = {
          x: inverse * inverse * (right - radius) + 2 * inverse * t * right + t * t * right,
          y: inverse * inverse * bottom + 2 * inverse * t * bottom + t * t * (bottom - radius),
        }
        layers.push(...stroke(previous.x, previous.y, next.x, next.y, thickness, color))
        previous = next
      }
      layers.push(...stroke(right, bottom - radius, right, box.top, thickness, color))
    } else if (content.kind === 'strike') {
      layers.push(
        ...stroke(
          box.left + box.width * content.x1Ratio,
          box.top + box.height * content.y1Ratio,
          box.left + box.width * content.x2Ratio,
          box.top + box.height * content.y2Ratio,
          content.thickness ?? 2,
          content.color ?? '#4a5f78',
        ),
      )
    }
  }
  // 零宽图元叠加后，用透明占位框向 MathJax 报告整张图的尺寸与基线。
  layers.push(
    parser.create('node', 'mspace', [], {
      width: em(metrics.width),
      height: em(metrics.height / 2),
      depth: em(metrics.height / 2),
    }) as MmlNode,
  )
  return parser.create('node', 'mrow', layers) as MmlNode
}

const makeCommand =
  (kind: 'expression' | 'macro'): ParseMethod =>
  (parser, name): void => {
    if (typeof name !== 'string') throw new Error('无效的 MathJax 命令。')
    const input = parser.GetArgument(name)
    try {
      if (input.length > 10000) throw new Error('输入超过 MathJax 插件的长度限制（最多 10000 个字符）。')
      const scene = kind === 'expression' ? shushi(input).scene : compileMacro(input)
      parser.Push(createSceneNode(parser, scene))
    } catch (error) {
      throw new TexError('ShushiError', 'Shushi：%1', error instanceof Error ? error.message : String(error))
    }
  }

new CommandMap('shushi-commands', {
  Shushi: makeCommand('expression'),
  ShushiMacro: makeCommand('macro'),
})
Configuration.create('shushi', { handler: { macro: ['shushi-commands'] } })
