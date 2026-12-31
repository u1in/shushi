import Color from 'color'
import type { Canvas, CanvasKit, Color as SkiaColor, FontMgr, Paint } from 'canvaskit-wasm'
import type { GridScene } from '@u1in/shushi-grid'
import { createGridDrawing, type GridDrawingStroke, type GridDrawingText } from '../../renderers/src/grid-drawing'

const resolveColor = (skia: CanvasKit, value: string, opacity = 1): SkiaColor => {
  try {
    const color = Color(value).rgb()
    return skia.Color(color.red(), color.green(), color.blue(), color.alpha() * opacity)
  } catch {
    return skia.BLACK
  }
}

const drawStroke = (skia: CanvasKit, canvas: Canvas, paint: Paint, stroke: GridDrawingStroke): void => {
  const guide = stroke.kind === 'guide' ? stroke : undefined
  paint.setColor(resolveColor(skia, stroke.color, guide?.opacity))
  paint.setStrokeWidth(stroke.thickness)
  paint.setStrokeCap(stroke.lineCap === 'round' ? skia.StrokeCap.Round : skia.StrokeCap.Butt)
  const dash = guide ? skia.PathEffect.MakeDash(guide.dash) : null
  paint.setPathEffect(dash)
  try {
    if (stroke.kind === 'corner') {
      const { left, top, right, bottom, curveStartX, curveEndY } = stroke
      const builder = new skia.PathBuilder()
      builder.moveTo(left, bottom).lineTo(curveStartX, bottom).quadTo(right, bottom, right, curveEndY)
      builder.lineTo(right, top)
      const path = builder.detachAndDelete()
      try {
        canvas.drawPath(path, paint)
      } finally {
        path.delete()
      }
    } else {
      canvas.drawLine(stroke.x1, stroke.y1, stroke.x2, stroke.y2, paint)
    }
  } finally {
    dash?.delete()
  }
}

const splitFontFamilies = (value: string): string[] =>
  value.split(',').map((family) => family.trim().replace(/^(['"])(.*)\1$/, '$2'))

const drawText = (skia: CanvasKit, canvas: Canvas, fonts: FontMgr, fallback: string[], text: GridDrawingText): void => {
  // 宏文字在一个锚点内按单行绘制。字体列表按指定字体、场景字体和随包字体依次回退。
  const value = text.text.replace(/[ \t\r\n]+/g, ' ').replace(/^ | $/g, '')
  if (!value) return
  const style = new skia.ParagraphStyle({
    textStyle: {
      color: resolveColor(skia, text.color),
      fontFamilies: [...splitFontFamilies(text.fontFamily), ...fallback],
      fontSize: text.fontSize,
      fontFeatures: [{ name: 'tnum', value: 1 }],
      fontStyle: { weight: skia.FontWeight.Normal },
    },
    textAlign: skia.TextAlign.Left,
    maxLines: 1,
  })
  const builder = skia.ParagraphBuilder.Make(style, fonts)
  try {
    builder.addText(value)
    const paragraph = builder.build()
    try {
      paragraph.layout(Infinity)
      const width = paragraph.getLongestLine()
      const height = paragraph.getHeight()
      const x = text.x - (text.horizontalAlign === 'center' ? width / 2 : text.horizontalAlign === 'right' ? width : 0)
      const y = text.y - (text.verticalAlign === 'center' ? height / 2 : text.verticalAlign === 'bottom' ? height : 0)
      canvas.drawParagraph(paragraph, x, y)
    } finally {
      paragraph.delete()
    }
  } finally {
    builder.delete()
  }
}

/** 将网格直接绘制到透明位图，并交给 Skia 编码为 PNG。 */
export const renderGridPng = (scene: GridScene, skia: CanvasKit, fontBuffers: ArrayBuffer[]): Uint8Array => {
  const drawing = createGridDrawing(scene)
  const width = Math.max(1, Math.round(drawing.width))
  const height = Math.max(1, Math.round(drawing.height))
  if (width * height >= 2 ** 29) throw new Error('图片尺寸过大，请缩小宏的排版尺寸。')
  const surface = skia.MakeSurface(width, height)
  if (!surface) throw new Error('无法创建图片，请缩小宏的排版尺寸。')
  try {
    const paint = new skia.Paint()
    const fonts = skia.FontMgr.FromData(...fontBuffers)
    try {
      if (!fonts) throw new Error('无法读取字体，请检查字体文件。')
      const canvas = surface.getCanvas()
      const fallback = Array.from({ length: fonts.countFamilies() }, (_, index) => fonts.getFamilyName(index))
      const defaultFamilies = splitFontFamilies(drawing.defaultFontFamily)
      const fontFamilies = [...defaultFamilies, ...fallback]
      paint.setStyle(skia.PaintStyle.Stroke)
      paint.setAntiAlias(true)
      drawing.strokes.forEach((stroke) => drawStroke(skia, canvas, paint, stroke))
      drawing.texts.forEach((text) => drawText(skia, canvas, fonts, fontFamilies, text))
      const image = surface.makeImageSnapshot()
      try {
        const png = image.encodeToBytes(skia.ImageFormat.PNG)
        if (!png) throw new Error('无法生成 PNG 图片。')
        return png
      } finally {
        image.delete()
      }
    } finally {
      fonts?.delete()
      paint.delete()
    }
  } finally {
    surface.dispose()
  }
}
