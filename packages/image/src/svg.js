import { renderSvgString } from '@u1in/shushi-core'
import { compileImageScene } from './source.js'

export const renderMacroSvg = (source) =>
  new TextEncoder().encode(renderSvgString(compileImageScene(source), { embedFont: true }))
