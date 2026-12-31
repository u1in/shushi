import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import initCanvasKit from 'canvaskit-wasm'
import { createMacroPngRenderer } from './bitmap.js'
import { imageFontNames } from './image-fonts.js'

const require = createRequire(import.meta.url)
const wasmPath = require.resolve('canvaskit-wasm/bin/canvaskit.wasm')
const readFont = async (path) => new Uint8Array(await readFile(path)).buffer

export const renderMacroPng = createMacroPngRenderer(
  () =>
    Promise.all([
      initCanvasKit({ locateFile: () => wasmPath, print: console.error }),
      Promise.all(imageFontNames.map((name) => readFont(new URL(`../fonts/${name}`, import.meta.url)))),
    ]),
  readFont,
)
