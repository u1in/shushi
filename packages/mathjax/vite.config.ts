import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

const coreSvgString = fileURLToPath(new URL('../core/src/svg-string.ts', import.meta.url))
const noEmbeddedFonts = fileURLToPath(new URL('./src/embedded-fonts-unavailable.ts', import.meta.url))

export default defineConfig({
  // 门户默认生成不嵌字体的 SVG 字符串；MathJax 只读取场景，不能把无关字体打进独立 JS。
  plugins: [
    {
      name: 'mathjax-example',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'example.html',
          source: readFileSync(new URL('./example.html', import.meta.url), 'utf8'),
        })
      },
    },
    {
      name: 'mathjax-without-embedded-fonts',
      enforce: 'pre',
      resolveId(source, importer) {
        if (source === './embedded-fonts' && importer === coreSvgString) return noEmbeddedFonts
      },
    },
  ],
  root: fileURLToPath(new URL('.', import.meta.url)),
  build: {
    outDir: '../../dist/mathjax',
    emptyOutDir: true,
    minify: false,
    target: 'es2022',
    lib: {
      entry: fileURLToPath(new URL('./src/component.ts', import.meta.url)),
      formats: ['iife'],
      name: 'ShushiMathJax',
      fileName: () => 'shushi-mathjax.js',
    },
  },
})
