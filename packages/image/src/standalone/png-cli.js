import { runImageCli } from '../cli-io.js'
import { renderMacroPng } from './png.js'
import { txikiIo } from './txiki-io.js'

runImageCli(renderMacroPng, { name: 'shushi-image-png', formats: ['png'] }, txikiIo)
