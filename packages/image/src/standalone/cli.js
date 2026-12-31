import { runImageCli } from '../cli-io.js'
import { macroImageFormats } from '../options.js'
import { renderMacroSvg } from '../svg.js'
import { renderMacroPng } from './png.js'
import { txikiIo } from './txiki-io.js'

runImageCli(
  (source, options) => (options.format === 'svg' ? renderMacroSvg(source) : renderMacroPng(source, options)),
  { name: 'shushi-image', formats: macroImageFormats },
  txikiIo,
)
