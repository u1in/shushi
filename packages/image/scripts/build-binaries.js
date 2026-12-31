import { execFileSync } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { imageFontNames } from '../src/image-fonts.js'
import { bundleImage, checkPngImports, imageRoot, prepareImageDist } from './bundle.js'

const require = createRequire(import.meta.url)
const targets = [
  { platform: 'linux', suffix: 'linux-x64', env: 'SHUSHI_TJS_LINUX', compiler: 'tjs' },
  { platform: 'win32', suffix: 'windows-x64.exe', env: 'SHUSHI_TJS_WINDOWS', compiler: 'tjs.exe' },
]
const customTargets = targets.filter(({ env }) => process.env[env])
const buildTargets = customTargets.length
  ? customTargets
  : targets.filter(({ platform }) => platform === process.platform)
if (process.arch !== 'x64' || buildTargets.length === 0)
  throw new Error('请使用 Linux x64 或 Windows x64 构建图片工具。')

const formats = []
if (!process.argv.includes('--png-only')) formats.unshift(['cli', 'shushi-image'])
if (!process.argv.includes('--dual-only')) formats.push(['png-cli', 'shushi-image-png'])

const wasm = require.resolve('canvaskit-wasm/bin/canvaskit.wasm')
const files = [['canvaskit.wasm', wasm], ...imageFontNames.map((name) => [name, join(imageRoot, 'fonts', name)])]
const assets = Object.fromEntries(files.map(([name, path]) => [name, gzipSync(readFileSync(path)).toString('base64')]))
const assetPlugin = {
  name: 'shushi-image-assets',
  resolveId: (id) => (id === 'shushi-image:assets' ? '\0shushi-image:assets' : null),
  load: (id) => (id === '\0shushi-image:assets' ? `export const packed = ${JSON.stringify(assets)}` : null),
}

const runCompiler = (target, bundlePath, outputPath) => {
  const compiler = process.env[target.env] || target.compiler
  let paths = [bundlePath, outputPath]
  if (process.platform === 'linux' && target.platform === 'win32') {
    paths = paths.map((path) => execFileSync('wslpath', ['-w', path], { encoding: 'utf8' }).trim())
  }
  try {
    execFileSync(compiler, ['compile', ...paths], { stdio: 'inherit' })
  } catch (error) {
    throw new Error(`无法打包 ${target.suffix}。请检查 ${compiler} 或通过 ${target.env} 指定 txiki.js 路径。`, {
      cause: error,
    })
  }
}

prepareImageDist()
const tempDir = mkdtempSync(join(tmpdir(), 'shushi-image-'))
const staging = mkdtempSync(join(imageRoot, 'dist', '.txiki-'))
try {
  for (const [entry, name] of formats) {
    const chunk = await bundleImage(`src/standalone/${entry}.js`, {
      platform: 'browser',
      external: [/^node:/, 'tjs:path'],
      plugins: [assetPlugin],
      output: { minify: true },
    })
    if (entry === 'png-cli') checkPngImports(chunk)
    const externalImports = [...chunk.imports, ...chunk.dynamicImports].filter((id) => id !== 'tjs:path')
    if (externalImports.length) throw new Error(`独立程序包含外部模块 ${externalImports.join(', ')}`)
    const bundlePath = join(tempDir, `${entry}.js`)
    writeFileSync(bundlePath, chunk.code)
    for (const target of buildTargets) {
      const filename = `${name}-${target.suffix}`
      const outputPath = join(staging, filename)
      runCompiler(target, bundlePath, outputPath)
      chmodSync(outputPath, 0o755)
      renameSync(outputPath, join(imageRoot, 'dist', filename))
      console.log(`已构建 packages/image/dist/${filename}`)
    }
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true })
  rmSync(staging, { recursive: true, force: true })
}
