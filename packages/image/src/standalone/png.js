import initCanvasKit from 'canvaskit-wasm'
import { packed } from 'shushi-image:assets'
import { createMacroPngRenderer } from '../bitmap.js'
import { imageFontNames } from '../image-fonts.js'

const readAsset = (name) => {
  const compressed = Uint8Array.fromBase64(packed[name])
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}

/** txiki.js 的 TextDecoder 只提供 UTF-8，CanvasKit 初始化时还会建立 UTF-16LE 解码器。 */
const initWithDecoder = async (wasm) => {
  const NativeTextDecoder = globalThis.TextDecoder
  const nativeFetch = globalThis.fetch
  const wasmUrl = 'shushi-image:canvaskit.wasm'
  globalThis.TextDecoder = class extends NativeTextDecoder {
    constructor(encoding, options) {
      super(encoding === 'utf-16le' ? 'utf-8' : encoding, options)
      this.utf16le = encoding === 'utf-16le'
    }

    decode(bytes, options) {
      if (!this.utf16le) return super.decode(bytes, options)
      const view = new DataView(bytes.buffer ?? bytes, bytes.byteOffset ?? 0, bytes.byteLength)
      let result = ''
      for (let i = 0; i + 1 < view.byteLength; i += 2) result += String.fromCharCode(view.getUint16(i, true))
      return result
    }
  }
  // CanvasKit 通过公开的 locateFile 接口加载 WASM。只接管内嵌资源的读取。
  globalThis.fetch = async (input, options) =>
    input === wasmUrl
      ? new Response(wasm, { headers: { 'Content-Type': 'application/wasm' } })
      : nativeFetch(input, options)
  try {
    return await initCanvasKit({ locateFile: () => wasmUrl, print: console.error })
  } finally {
    globalThis.fetch = nativeFetch
    globalThis.TextDecoder = NativeTextDecoder
  }
}

export const renderMacroPng = createMacroPngRenderer(
  () => Promise.all([readAsset('canvaskit.wasm').then(initWithDecoder), Promise.all(imageFontNames.map(readAsset))]),
  async (path) => new Uint8Array(await globalThis.tjs.readFile(path)).buffer,
)
