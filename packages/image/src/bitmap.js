import { renderGridPng } from '../dist/png-renderer.js'
import { macroImageDefaults } from './options.js'
import { compileImageScene } from './source.js'

/** 位图后端共用场景编译与资源缓存，各运行时只提供读取资源和初始化的方式。 */
export const createMacroPngRenderer = (loadResources, readFont) => {
  let runtime
  return async (source, options = {}) => {
    const scene = compileImageScene(source)
    runtime ??= loadResources().catch((error) => {
      runtime = undefined
      throw error
    })
    const [[skia, fonts], extraFonts] = await Promise.all([
      runtime,
      Promise.all((options.fontFiles ?? macroImageDefaults.fontFiles).map(readFont)),
    ])
    return renderGridPng(scene, skia, [...fonts, ...extraFonts])
  }
}
