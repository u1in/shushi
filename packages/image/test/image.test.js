import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { PNG } from 'pngjs'
import { renderMacroImage } from '../src/index.js'

const macro = '3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;'
const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url))
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

const run = (args, input = macro) => spawnSync(process.execPath, [cli, ...args], { input })

test('默认导出嵌入字体的完整 SVG', async () => {
  const svg = (await renderMacroImage(macro)).toString('utf8')
  assert.match(svg, /^<svg\b/)
  assert.match(svg, /@font-face/)
  assert.match(svg, /<text\b/)
})

test('SVG 和 PNG 默认使用黑色，宏中的自动配色可显式开启', async () => {
  const rows = 'ROW(CELL(MM(3), RB(1)), MM(+), CELL(MM(8), DOT), BRACKET, MM(4)), LINE'
  const defaultSource = `GRID(${rows})`
  const disabledSource = `GRID(KV(autoColor, false), ${rows})`
  const enabledSource = `GRID(KV(autoColor, true), ${rows})`
  const svg = (await renderMacroImage(defaultSource)).toString()
  const colors = new Set(Array.from(svg.matchAll(/(?:fill|stroke):([^;"\s]+)/g), ([, color]) => color))
  assert.deepEqual(colors, new Set(['none', '#000000']))
  assert.equal((await renderMacroImage(disabledSource)).toString(), svg)
  assert.notEqual((await renderMacroImage(enabledSource)).toString(), svg)

  const plainPng = await renderMacroImage(defaultSource, { format: 'png' })
  const enabledPng = await renderMacroImage(enabledSource, { format: 'png' })
  assert.deepEqual(await renderMacroImage(disabledSource, { format: 'png' }), plainPng)
  assert.ok(PNG.sync.read(plainPng).data.every((value, index) => index % 4 === 3 || value === 0))
  assert.ok(PNG.sync.read(enabledPng).data.some((value, index) => index % 4 !== 3 && value > 0))
})

test('导出保留宏中指定的样式颜色', async () => {
  const source = 'GRID(ROW(MM(3, KV(style, addition.addend))), LINE(STYLE(KV(color, "#2563eb"))))'
  const svg = (await renderMacroImage(source)).toString()
  assert.match(svg, /fill:#c43e49/)
  assert.match(svg, /stroke:#2563eb/)
})

test('PNG 包含实际绘制的数字，且不同数字产生不同像素', async () => {
  const [one, eight] = await Promise.all([
    renderMacroImage('1;', { format: 'png' }),
    renderMacroImage('8;', { format: 'png' }),
  ])
  assert.deepEqual(one.subarray(0, 8), pngSignature)
  const a = PNG.sync.read(one)
  const b = PNG.sync.read(eight)
  assert.ok(
    a.data.some((value, index) => index % 4 === 3 && value > 0),
    '文字必须有可见像素',
  )
  assert.notDeepEqual(a.data, b.data)
})

test('CLI 默认值与 npm 接口相同，失败时不向标准输出写入图片', async () => {
  const svg = run([])
  assert.equal(svg.status, 0)
  assert.deepEqual(svg.stdout, await renderMacroImage(macro))
  const png = run(['--format', 'png'])
  assert.equal(png.status, 0)
  assert.deepEqual(png.stdout.subarray(0, 8), pngSignature)
  for (const result of [
    run(['--format', 'jpeg']),
    run([], 'GRID('),
    run(['--font', '/missing/font.ttf', '--format', 'png']),
  ]) {
    assert.notEqual(result.status, 0)
    assert.equal(result.stdout.length, 0)
    assert.ok(result.stderr.length > 0)
  }
})

test('CLI 优先使用单个宏源码参数，省略时仍读取标准输入', () => {
  const expectedSvg = run([]).stdout
  for (const args of [[macro], ['--', macro]]) {
    const svg = run(args, 'GRID(')
    assert.equal(svg.status, 0, svg.stderr.toString())
    assert.deepEqual(svg.stdout, expectedSvg)
  }

  const expectedPng = run(['--format', 'png']).stdout
  for (const args of [
    ['--format', 'png', macro],
    [macro, '--format', 'png'],
  ]) {
    const png = run(args, 'GRID(')
    assert.equal(png.status, 0, png.stderr.toString())
    assert.deepEqual(png.stdout, expectedPng)
  }

  const duplicate = run([macro, macro])
  assert.equal(duplicate.status, 1)
  assert.equal(duplicate.stdout.length, 0)
  assert.match(duplicate.stderr.toString(), /参数有误/)

  const empty = run([''])
  assert.equal(empty.status, 1)
  assert.equal(empty.stdout.length, 0)
})

test('CLI 按 JSON 配置导出并允许显式参数覆盖', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'shushi-config-'))
  try {
    const configPath = join(directory, '配置.json')
    const name = 'math font.ttf'
    const font = join(directory, name)
    copyFileSync(new URL('../fonts/stix-two-math-latin-400-normal.ttf', import.meta.url), font)
    writeFileSync(configPath, `\uFEFF${JSON.stringify({ format: 'png', fontFiles: [name] })}`)

    const configured = run(['--config', configPath, macro], 'GRID(')
    assert.equal(configured.status, 0, configured.stderr.toString())
    assert.deepEqual(configured.stdout, await renderMacroImage(macro, { format: 'png', fontFiles: [font] }))

    const overrideFormat = run(['--config', configPath, '--format', 'svg'])
    assert.equal(overrideFormat.status, 0, overrideFormat.stderr.toString())
    assert.deepEqual(overrideFormat.stdout, await renderMacroImage(macro))

    writeFileSync(configPath, JSON.stringify({ format: 'png', fontFiles: ['missing.ttf'] }))
    const overrideFonts = run(['--config', configPath, '--font', font])
    assert.equal(overrideFonts.status, 0, overrideFonts.stderr.toString())
    assert.deepEqual(overrideFonts.stdout, configured.stdout)

    const missing = run(['--config', join(directory, 'missing.json')])
    assert.equal(missing.status, 1)
    assert.equal(missing.stdout.length, 0)
    assert.match(missing.stderr.toString(), /无法读取配置文件/)

    for (const [content, message] of [
      ['{', /JSON 语法/],
      ['[]', /JSON 对象/],
      ['{"format":"jpeg"}', /format 只支持/],
      ['{"fontFiles":"math.ttf"}', /fontFiles 应为/],
    ]) {
      writeFileSync(configPath, content)
      const invalid = run(['--config', configPath])
      assert.equal(invalid.status, 1)
      assert.equal(invalid.stdout.length, 0)
      assert.match(invalid.stderr.toString(), message)
    }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('不合法的格式和空宏被拒绝', async () => {
  await assert.rejects(renderMacroImage('', { format: 'png' }))
  await assert.rejects(renderMacroImage(macro, { format: 'jpeg' }))
})

test('PNG 直接绘制厂字弯、删除线和辅助网格', async () => {
  const source = `GRID(KV(showGrid, true),
    ROW(MM(3), BRACKET, MM(1), CELL(MM(4), STRIKE(KV(color, "#008000")))))`
  const png = PNG.sync.read(await renderMacroImage(source, { format: 'png' }))
  const pixels = Array.from({ length: png.width * png.height }, (_, index) =>
    png.data.subarray(index * 4, index * 4 + 4),
  )
  const bracket = PNG.sync.read(await renderMacroImage('BRKT;', { format: 'png' }))
  assert.ok(
    bracket.data.some((value, index) => index % 4 === 3 && value > 0),
    '独占一格的厂字弯应有可见像素',
  )
  assert.ok(
    pixels.some(([r, g, b, a]) => r < 50 && g > 100 && b < 50 && a > 0),
    '删除线应绘制绿色像素',
  )
  assert.ok(
    pixels.some(([r, g, b, a]) => b > g && g > r && a > 0 && a < 255),
    '辅助网格应有半透明像素',
  )
  assert.equal(png.data[3], 0)
})

test('PNG-only 命令默认输出 PNG，也接受显式格式', () => {
  const entry = fileURLToPath(new URL('../src/png-cli.js', import.meta.url))
  const defaultPng = spawnSync(process.execPath, [entry, macro], { input: 'GRID(' })
  assert.equal(defaultPng.status, 0, defaultPng.stderr.toString())
  assert.deepEqual(defaultPng.stdout, run(['--format', 'png']).stdout)
  const explicitPng = spawnSync(process.execPath, [entry, '--format', 'png'], { input: macro })
  assert.equal(explicitPng.status, 0, explicitPng.stderr.toString())
  assert.deepEqual(explicitPng.stdout, defaultPng.stdout)
  const rejected = spawnSync(process.execPath, [entry, '--format', 'svg'], { input: macro })
  assert.notEqual(rejected.status, 0)
  assert.equal(rejected.stdout.length, 0)
  assert.ok(rejected.stderr.length > 0)
})
