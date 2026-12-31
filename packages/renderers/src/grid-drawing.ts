import { getGridElementRect, getGridTextAnchor, resolveGridMetrics } from '@u1in/shushi-grid'
import type { GridEdge, GridElement, GridMetrics, GridScene } from '@u1in/shushi-grid'

/** 未指定线宽时，横线和竖线共享同一默认值。 */
export const DEFAULT_EDGE_THICKNESS = 2

const DEFAULT_TEXT = '#172033'
const DEFAULT_RULE = '#4a5f78'
const DEFAULT_GUIDE = '#a7bbdd'
const DEFAULT_BRACKET = '#4a5f78'
export const DEFAULT_RENDER_FONT_FAMILY =
  "'STIX Two Math', 'CMU Serif', 'Computer Modern', 'Latin Modern Roman', 'Cambria Math', math, 'Times New Roman', 'Noto Serif SC', serif"

type TextStyle = {
  color: string
  fontWeight: 400
}

/** 竖式字体统一使用常规字重；颜色仍由语义 token 区分。 */
const textStyle = (color: string): TextStyle => ({ color, fontWeight: 400 })

/** 与 renderer.css 中内置语义 token 对齐，供独立绘图后端解析颜色。 */
const TEXT_STYLES: Record<string, TextStyle> = {
  'macro.default-text': textStyle(DEFAULT_TEXT),
  'macro.decimal': textStyle('#c2185b'),
  'division.divisor': textStyle('#c43e49'),
  'division.quotient': textStyle('#be4c00'),
  'division.dividend': textStyle('#b2468a'),
  'division.appended-zero': textStyle('#c9a3bd'),
  'division.partial-minuend': textStyle('#4f9b3e'),
  'division.remainder': textStyle('#4f9b3e'),
  'division.partial-subtrahend': textStyle('#9752b4'),
  'division.decimal-separator': textStyle('#c2185b'),
  'division.dividend-decimal-separator': textStyle('#c2185b'),
  'multiplication.multiplicand': textStyle('#c43e49'),
  'addition.addend': textStyle('#c43e49'),
  'subtraction.minuend': textStyle('#c43e49'),
  'multiplication.multiplier': textStyle('#0096c9'),
  'multiplication.operator': textStyle('#0096c9'),
  'multiplication.carry': textStyle('#00a079'),
  'addition.carry': textStyle('#00a079'),
  'subtraction.borrow': textStyle('#00a079'),
  'multiplication.addition-carry': textStyle('#9752b4'),
  'multiplication.partial-product': textStyle('#4f9b3e'),
  'multiplication.product': textStyle('#be4c00'),
  'addition.sum': textStyle('#be4c00'),
  'subtraction.difference': textStyle('#be4c00'),
  'addition.operator': textStyle('#7b3fa0'),
  'subtraction.operator': textStyle('#7b3fa0'),
  'subtraction.negative-sign': textStyle('#7b3fa0'),
  'subtraction.subtrahend': textStyle('#0096c9'),
  'short-division.divisor': textStyle('#c43e49'),
  'short-division.remainder-label': textStyle('#c43e49'),
  'short-division.dividend': textStyle('#b2468a'),
  'short-division.remainder': textStyle('#4f9b3e'),
  'short-division.final': textStyle('#be4c00'),
}

type LineStyle = {
  color: string
  lineCap: 'butt' | 'round'
  strokeWidth?: number
}

/** 线条 token 的默认值与 renderer.css 保持一致；内容级 color/thickness 会覆盖它们。 */
const LINE_STYLES: Record<string, LineStyle> = {
  'division.bracket': { color: DEFAULT_BRACKET, lineCap: 'butt', strokeWidth: 2 },
  'division.bracket-top-line': { color: DEFAULT_BRACKET, lineCap: 'butt' },
  'division.subtraction-bar': { color: DEFAULT_RULE, lineCap: 'butt' },
  'multiplication.input-bar': { color: DEFAULT_RULE, lineCap: 'butt' },
  'multiplication.sum-bar': { color: DEFAULT_RULE, lineCap: 'butt' },
  'addition.sum-bar': { color: DEFAULT_RULE, lineCap: 'butt' },
  'subtraction.difference-bar': { color: DEFAULT_RULE, lineCap: 'butt' },
  'short-division.bar': { color: DEFAULT_RULE, lineCap: 'butt', strokeWidth: 2 },
  'short-division.separator': { color: '#3986e4', lineCap: 'butt', strokeWidth: 2 },
}

export const getTextStyle = (element: GridElement, scene: GridScene): TextStyle => {
  if (element.content.kind !== 'text') return textStyle(DEFAULT_TEXT)
  const token = element.content.styleToken ?? scene.defaultTextStyleToken
  return TEXT_STYLES[token ?? ''] ?? textStyle(DEFAULT_TEXT)
}

export const getLineStyle = (element: GridElement): LineStyle => {
  const token = element.styleToken
  // 无样式 token 的直线也使用平直端点，与 DOM 矩形线及自动运算宏保持一致。
  return LINE_STYLES[token ?? ''] ?? { color: DEFAULT_RULE, lineCap: 'butt' }
}

type StrokeStyle = {
  color: string
  lineCap: 'butt' | 'round'
  thickness: number
}

type LineEndpoints = {
  x1: number
  y1: number
  x2: number
  y2: number
}

type ElementInfo = {
  id: string
  styleToken?: string
}

type GuideLine = StrokeStyle &
  LineEndpoints & {
    kind: 'guide'
    direction: 'vertical' | 'horizontal'
    dash: [number, number]
    opacity: number
  }

type Rule = StrokeStyle & LineEndpoints & ElementInfo & ({ kind: 'line'; edge: GridEdge } | { kind: 'strike' })

type Corner = StrokeStyle &
  ElementInfo & {
    kind: 'corner'
    corner: 'bottomRight'
    left: number
    top: number
    right: number
    bottom: number
    curveStartX: number
    curveEndY: number
  }

export type GridDrawingStroke = GuideLine | Rule | Corner
export type GridDrawingText = ElementInfo &
  TextStyle &
  ReturnType<typeof getGridTextAnchor> & {
    text: string
    fontFamily: string
    fontSize: number
  }

const resolveGuideLines = (metrics: GridMetrics): GuideLine[] => {
  const { rowOffsets, columnOffsets } = metrics
  const top = rowOffsets[0]
  const bottom = rowOffsets[rowOffsets.length - 1]
  const left = columnOffsets[0]
  const right = columnOffsets[columnOffsets.length - 1]
  const style = {
    kind: 'guide',
    color: DEFAULT_GUIDE,
    lineCap: 'butt',
    thickness: 1,
    dash: [2, 5],
    opacity: 0.68,
  } satisfies Omit<GuideLine, keyof LineEndpoints | 'direction'>
  return [
    ...columnOffsets.map((x) => ({ ...style, direction: 'vertical' as const, x1: x, y1: top, x2: x, y2: bottom })),
    ...rowOffsets.map((y) => ({ ...style, direction: 'horizontal' as const, x1: left, y1: y, x2: right, y2: y })),
  ]
}

/** 解析独立绘图所用的坐标、样式与图层顺序，供 SVG 和位图共用。 */
export const createGridDrawing = (scene: GridScene) => {
  const metrics = resolveGridMetrics(scene)
  const strokes: GridDrawingStroke[] = scene.showGuideGrid ? resolveGuideLines(metrics) : []
  const texts: GridDrawingText[] = []
  const defaultFontFamily = scene.fontFamily ?? DEFAULT_RENDER_FONT_FAMILY

  for (const element of scene.elements) {
    const { id, position, content, styleToken } = element
    const rect = getGridElementRect(element, metrics)
    const { left, top, width, height } = rect
    switch (content.kind) {
      case 'text': {
        const anchor = getGridTextAnchor(
          rect,
          content.horizontalAlign ?? scene.textHorizontalAlign,
          content.verticalAlign ?? scene.textVerticalAlign,
        )
        const style = getTextStyle(element, scene)
        texts.push({
          ...anchor,
          ...style,
          id,
          styleToken: content.styleToken ?? scene.defaultTextStyleToken,
          color: content.color ?? style.color,
          text: content.text,
          fontFamily: content.fontFamily ?? defaultFontFamily,
          fontSize: scene.fontSize * (content.fontSizeRatio ?? 1),
        })
        break
      }
      case 'line': {
        if (position.kind !== 'edge') throw new Error(`线元素 ${id} 必须定位在单元格边上。`)
        const style = getLineStyle(element)
        strokes.push({
          kind: 'line',
          id,
          styleToken,
          edge: position.edge,
          x1: left,
          y1: top,
          x2: left + width,
          y2: top + height,
          color: content.color ?? style.color,
          lineCap: position.edge === 'top' || position.edge === 'bottom' ? 'butt' : style.lineCap,
          thickness: content.thickness ?? style.strokeWidth ?? DEFAULT_EDGE_THICKNESS,
        })
        break
      }
      case 'strike': {
        if (position.kind !== 'cell') throw new Error(`删除线元素 ${id} 必须定位在单元格区域。`)
        strokes.push({
          kind: 'strike',
          id,
          styleToken,
          x1: left + width * content.x1Ratio,
          y1: top + height * content.y1Ratio,
          x2: left + width * content.x2Ratio,
          y2: top + height * content.y2Ratio,
          color: content.color ?? DEFAULT_RULE,
          lineCap: 'round',
          thickness: content.thickness ?? 2,
        })
        break
      }
      case 'corner': {
        if (position.kind !== 'cell') throw new Error(`圆角元素 ${id} 必须定位在单元格区域。`)
        const style = getLineStyle(element)
        const radius = Math.min(width, height) * content.radiusRatio
        const right = left + width
        const bottom = top + height
        strokes.push({
          kind: 'corner',
          id,
          styleToken,
          corner: content.corner,
          left,
          top,
          right,
          bottom,
          curveStartX: right - radius,
          curveEndY: bottom - radius,
          color: content.color ?? style.color,
          lineCap: style.lineCap,
          thickness: content.thickness ?? style.strokeWidth ?? 3,
        })
        break
      }
    }
  }
  return { width: metrics.width, height: metrics.height, defaultFontFamily, strokes, texts }
}
