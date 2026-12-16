import { getGridElementRect, getGridTextAnchor, resolveGridMetrics, type GridScene } from '@u1in/shushi-grid'
import { DEFAULT_EDGE_THICKNESS, getLineStyle, getTextStyle } from './svg-renderer-core'

const escapeText = (text: string): string =>
  text.replace(/[\\{}$%#&_~^]|\s/gu, (character) => {
    switch (character) {
      case '\\':
        return '\\textbackslash{}'
      case '#':
        return '\\char35{}'
      case '~':
        return '\\textasciitilde{}'
      case '^':
        return '\\textasciicircum{}'
      default:
        return character.trim() ? '\\' + character : ' '
    }
  })

const size = (value: number): string => value.toFixed(4) + 'em'

/** 仅将 LaTeX 自身可读取的颜色值写入公式，其他 CSS 颜色继承公式颜色。 */
const withColor = (body: string, color: string): string => {
  // 宏展开字符串中的 #1 会被 KaTeX 当成待填参数。颜色使用无井号的六位写法。
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)?.[1]
  const name = hex?.length === 3 ? hex.replace(/./g, '$&$&') : (hex ?? color)
  return hex || /^[a-z]+$/i.test(name) ? '\\textcolor{' + name + '}{' + body + '}' : body
}

const textAlignment = { left: '\\mathrlap', center: '\\mathclap', right: '\\mathllap' } as const
const mathSymbols = new Map([
  ['+', '+'],
  ['-', '-'],
  ['−', '-'],
  ['×', '\\times'],
  ['÷', '\\div'],
  ['·', '\\cdot'],
  ['☐', '\\square'],
  ['△', '\\triangle'],
  ['◯', '\\bigcirc'],
])

const formatText = (text: string): string => mathSymbols.get(text) ?? '\\text{' + escapeText(text) + '}'

/** 将通用网格坐标转换为 KaTeX 的可叠放盒子，所有尺寸随公式字号缩放。 */
export const renderKatexGrid = (scene: GridScene): string => {
  const metrics = resolveGridMetrics(scene)
  const em = (pixels: number): number => pixels / scene.fontSize
  const baseline = metrics.height / 2
  const overlay = (x: number, body: string): string => '\\mathrlap{\\kern' + size(em(x)) + body + '}'
  const raise = (y: number, body: string): string => '\\raisebox{' + size(em(y)) + '}{\\(' + body + '\\)}'
  // 线条和文字共用 raisebox 的基线。叠放时，rule 自带的偏移会使线条偏离网格。
  const rectangle = (left: number, top: number, width: number, height: number, color: string): string =>
    overlay(
      left,
      withColor(raise(baseline - top - height, '\\rule{' + size(em(width)) + '}{' + size(em(height)) + '}'), color),
    )

  const strokes: string[] = []
  const labels: string[] = []

  const line = (x1: number, y1: number, x2: number, y2: number, thickness: number, color: string): void => {
    const half = thickness / 2
    if (y1 === y2) {
      strokes.push(rectangle(Math.min(x1, x2), y1 - half, Math.abs(x2 - x1), thickness, color))
      return
    }
    if (x1 === x2) {
      strokes.push(rectangle(x1 - half, Math.min(y1, y2), thickness, Math.abs(y2 - y1), color))
      return
    }

    // KaTeX 只提供横竖矩形线，用短矩形逼近删除线和圆角路径中的斜段。
    const count = Math.min(32, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / half))
    for (let index = 0; index <= count; index++) {
      const fraction = index / count
      strokes.push(
        rectangle(x1 + (x2 - x1) * fraction - half, y1 + (y2 - y1) * fraction - half, thickness, thickness, color),
      )
    }
  }

  if (scene.showGuideGrid) {
    const { columnOffsets, rowOffsets } = metrics
    const left = columnOffsets[0]
    const right = columnOffsets[columnOffsets.length - 1]
    const top = rowOffsets[0]
    const bottom = rowOffsets[rowOffsets.length - 1]
    for (const x of columnOffsets) line(x, top, x, bottom, 1, '#a7bbdd')
    for (const y of rowOffsets) line(left, y, right, y, 1, '#a7bbdd')
  }

  for (const element of scene.elements) {
    const { content } = element
    const { left, top, width, height } = getGridElementRect(element, metrics)
    if (content.kind === 'text') {
      const anchor = getGridTextAnchor(
        { left, top, width, height },
        content.horizontalAlign ?? scene.textHorizontalAlign,
        content.verticalAlign ?? scene.textVerticalAlign,
      )
      const ratio = content.fontSizeRatio ?? 1
      const style = ratio <= 0.55 ? '\\scriptscriptstyle' : ratio < 0.9 ? '\\scriptstyle' : '\\textstyle'
      const ascent = ratio <= 0.55 ? 0.25 : ratio < 0.9 ? 0.35 : 0.5
      const y =
        baseline -
        anchor.y -
        scene.fontSize *
          (anchor.verticalAlign === 'top' ? ascent * 1.5 : anchor.verticalAlign === 'bottom' ? 0 : ascent * 0.68)
      const text = withColor(style + formatText(content.text), content.color ?? getTextStyle(element, scene).color)
      labels.push(overlay(anchor.x, raise(y, textAlignment[anchor.horizontalAlign] + '{' + text + '}')))
      continue
    }

    const defaults = getLineStyle(element)
    const color = content.color ?? defaults.color
    const thickness = content.thickness ?? defaults.strokeWidth ?? DEFAULT_EDGE_THICKNESS
    const right = left + width
    const bottom = top + height
    if (content.kind === 'line') {
      line(left, top, right, bottom, thickness, color)
    } else if (content.kind === 'strike') {
      line(
        left + width * content.x1Ratio,
        top + height * content.y1Ratio,
        left + width * content.x2Ratio,
        top + height * content.y2Ratio,
        thickness,
        color,
      )
    } else {
      const radius = Math.min(width, height) * content.radiusRatio
      line(left, bottom, right - radius, bottom, thickness, color)
      let previousX = right - radius
      let previousY = bottom
      // 与 SVG 厂字弯共用二次曲线的起点、控制点及终点。
      for (let step = 1; step <= 8; step++) {
        const fraction = step / 8
        const x = right - radius * (1 - fraction) ** 2
        const y = bottom - radius * fraction ** 2
        line(previousX, previousY, x, y, thickness, color)
        previousX = x
        previousY = y
      }
      line(right, bottom - radius, right, top, thickness, color)
    }
  }

  return (
    '\\vcenter{\\hbox{\\(\\rule[' +
    size(em(-baseline)) +
    ']{0em}{' +
    size(em(metrics.height)) +
    '}' +
    strokes.join('') +
    labels.join('') +
    '\\kern' +
    size(em(metrics.width)) +
    '\\)}}'
  )
}
