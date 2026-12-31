import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { rolldown } from 'rolldown'

export const imageRoot = fileURLToPath(new URL('../', import.meta.url))

export const checkPngImports = (chunk) => {
  const dependency = chunk.moduleIds.find((id) =>
    /(?:^|[/\\])(?:svg[.-]|embedded-fonts\.|resvg|shushi-core[/\\]|core[/\\]dist[/\\]index\.js)/.test(id),
  )
  if (dependency) throw new Error(`PNG-only 构建包含 SVG 相关模块 ${dependency}`)
}

export const bundleImage = async (entry, options = {}) => {
  const { output, ...input } = options
  const bundle = await rolldown({ cwd: imageRoot, input: entry, ...input })
  try {
    const { output: chunks } = await bundle.generate({ format: 'es', codeSplitting: false, ...output })
    const [chunk] = chunks
    if (chunks.length !== 1 || chunk.type !== 'chunk') throw new Error(`预期 ${entry} 生成一个 JavaScript 文件`)
    return chunk
  } finally {
    await bundle.close()
  }
}

export const prepareImageDist = () => mkdirSync(new URL('../dist/', import.meta.url), { recursive: true })
