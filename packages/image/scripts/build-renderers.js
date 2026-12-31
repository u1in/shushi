import { writeFileSync } from 'node:fs'
import { bundleImage, checkPngImports, prepareImageDist } from './bundle.js'

prepareImageDist()
for (const name of ['macro-entry', 'png-renderer']) {
  const chunk = await bundleImage(`src/${name}.ts`, { platform: 'node', external: ['color'] })
  checkPngImports(chunk)
  writeFileSync(new URL(`../dist/${name}.js`, import.meta.url), chunk.code)
}
