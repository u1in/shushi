/** Shared DOM-free SVG render tree used by the DOM and SSR renderers. */
import type { GridScene } from '@u1in/shushi-grid'
import { createGridDrawing, type GridDrawingStroke, type GridDrawingText } from './grid-drawing'

export interface SvgRenderNode {
  name: string
  attributes: Record<string, string | number | undefined>
  text?: string
  children?: SvgRenderNode[]
}

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'

const createNode = (
  name: string,
  attributes: Record<string, string | number | undefined>,
  children?: SvgRenderNode[],
  text?: string,
): SvgRenderNode => ({ name, attributes, children, text })

/** 把有限的渲染样式写成 SVG inline style，DOM 与字符串输出共享同一份属性。 */
const serializeStyle = (entries: Array<[string, string | number | undefined]>): string | undefined => {
  const values = entries.filter(([, value]) => value !== undefined).map(([name, value]) => `${name}:${String(value)}`)
  return values.length > 0 ? values.join(';') : undefined
}

const createStrokeNode = (stroke: GridDrawingStroke): SvgRenderNode => {
  const guide = stroke.kind === 'guide' ? stroke : undefined
  const identity =
    stroke.kind === 'guide'
      ? {}
      : {
          'data-style-token': stroke.styleToken,
          'data-grid-element-id': stroke.id,
        }
  const style = serializeStyle([
    ['fill', 'none'],
    ['stroke', stroke.color],
    ['stroke-dasharray', guide?.dash.join(' ')],
    ['stroke-linecap', stroke.lineCap],
    ['stroke-width', `${stroke.thickness}px`],
    ['opacity', guide?.opacity],
  ])
  if (stroke.kind === 'corner') {
    const { left, top, right, bottom, curveStartX, curveEndY } = stroke
    return createNode('path', {
      class: `grid-corner grid-corner--${stroke.corner}`,
      d: `M ${left} ${bottom} H ${curveStartX} Q ${right} ${bottom} ${right} ${curveEndY} V ${top}`,
      ...identity,
      style,
    })
  }
  const className =
    stroke.kind === 'guide'
      ? `grid-guide-line grid-guide-line--${stroke.direction}`
      : stroke.kind === 'line'
        ? `grid-edge grid-edge--${stroke.edge}`
        : 'grid-strike'
  return createNode('line', {
    class: className,
    x1: stroke.x1,
    y1: stroke.y1,
    x2: stroke.x2,
    y2: stroke.y2,
    ...identity,
    style,
  })
}

const createTextNode = (text: GridDrawingText): SvgRenderNode =>
  createNode(
    'text',
    {
      class: 'grid-text',
      x: text.x,
      y: text.y,
      'data-style-token': text.styleToken,
      'data-grid-element-id': text.id,
      style: serializeStyle([
        ['fill', text.color],
        ['font-family', text.fontFamily],
        ['font-size', `${text.fontSize}px`],
        ['font-variant-numeric', 'tabular-nums'],
        ['font-weight', text.fontWeight],
        ['line-height', 1],
        [
          'text-anchor',
          text.horizontalAlign === 'left' ? 'start' : text.horizontalAlign === 'right' ? 'end' : 'middle',
        ],
        [
          'dominant-baseline',
          text.verticalAlign === 'top' ? 'hanging' : text.verticalAlign === 'bottom' ? 'text-after-edge' : 'middle',
        ],
      ]),
    },
    undefined,
    text.text,
  )

export const createSvgRenderTree = (scene: GridScene): SvgRenderNode => {
  const drawing = createGridDrawing(scene)
  return createNode(
    'svg',
    {
      class: 'grid-svg',
      role: 'img',
      xmlns: SVG_NAMESPACE,
      style: serializeStyle([
        ['display', 'block'],
        ['--grid-font-size', `${scene.fontSize}px`],
        ['--grid-font-family', scene.fontFamily],
        ['font-family', drawing.defaultFontFamily],
        ['font-synthesis', 'none'],
      ]),
      viewBox: `0 0 ${drawing.width} ${drawing.height}`,
      width: drawing.width,
      height: drawing.height,
      'aria-label': scene.ariaLabel,
    },
    [
      createNode('g', { class: 'grid-line-layer', 'aria-hidden': 'true' }, drawing.strokes.map(createStrokeNode)),
      createNode('g', { class: 'grid-content-layer' }, drawing.texts.map(createTextNode)),
    ],
  )
}
