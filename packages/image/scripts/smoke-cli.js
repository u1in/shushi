import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PNG } from 'pngjs'

const executable = resolve(process.argv[2])
const macro = '3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;'
const cwd = mkdtempSync(join(tmpdir(), 'shushi-ci-image-'))
const run = (args, input = macro) => {
  const result = spawnSync(executable, args, { input, cwd, timeout: 30_000 })
  if (result.error) throw result.error
  return result
}

try {
  // 从临时目录运行，验证发布文件能独立读取内置运行时和资源。
  const svg = run([macro], 'GRID(')
  assert.equal(svg.status, 0, svg.stderr.toString())
  assert.match(svg.stdout.toString(), /^<svg\b/)
  assert.match(svg.stdout.toString(), /@font-face/)
  assert.match(svg.stdout.toString(), /fill:#000000/)
  const fromStdin = run([])
  assert.equal(fromStdin.status, 0, fromStdin.stderr.toString())
  assert.deepEqual(fromStdin.stdout, svg.stdout)

  writeFileSync(join(cwd, 'image.json'), JSON.stringify({ format: 'png' }))
  const png = run(['--config', 'image.json', macro], '')
  assert.equal(png.status, 0, png.stderr.toString())
  const bitmap = PNG.sync.read(png.stdout)
  assert.ok(
    bitmap.data.some((value, index) => index % 4 === 3 && value > 0),
    'PNG 应有可见像素',
  )
  assert.ok(
    bitmap.data.every((value, index) => index % 4 === 3 || value === 0),
    '默认 PNG 应使用黑色',
  )

  const override = run(['--config', 'image.json', '--format', 'svg'])
  assert.equal(override.status, 0, override.stderr.toString())
  assert.deepEqual(override.stdout, svg.stdout)

  const invalid = run(['--format', 'png'], 'GRID(')
  assert.equal(invalid.status, 1)
  assert.equal(invalid.stdout.length, 0)
  assert.ok(invalid.stderr.length > 0)
} finally {
  rmSync(cwd, { force: true, recursive: true })
}
