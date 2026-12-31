import { renderMacroSvg } from './svg.js'
import { macroImageDefaults } from './options.js'

/** 将一段宏源码转换为完整的 SVG 或 PNG 图片字节。 */
export const renderMacroImage = async (source, options = {}) => {
  const format = options.format ?? macroImageDefaults.format
  if (format === 'svg') return Buffer.from(renderMacroSvg(source))
  if (format === 'png') {
    const { renderMacroPng } = await import('./png.js')
    return Buffer.from(await renderMacroPng(source, options))
  }
  throw new Error('图片格式只支持 svg 或 png')
}
