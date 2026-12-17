import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageDirectory = fileURLToPath(new URL('../packages/latex/', import.meta.url))
const outputDirectory = fileURLToPath(new URL('../dist/latex/', import.meta.url))
const source = readFileSync(join(packageDirectory, 'shushi.sty'), 'utf8')
const version = source.match(/^\\ProvidesExplPackage\{shushi\}\{[^}]+\}\{(\d+\.\d+\.\d+)\}/m)?.[1]
const expectedTag = process.argv[2]

if (!version) throw new Error('无法从 shushi.sty 读取宏包版本。')
if (expectedTag && expectedTag !== 'latex-v' + version) {
  throw new Error('发布标签 ' + expectedTag + ' 与宏包版本 ' + version + ' 不一致。')
}

const tempDirectory = mkdtempSync(join(tmpdir(), 'shushi-latex-'))
const files = ['shushi.sty', 'example.tex', 'README.md', 'LICENSE']
const asset = 'shushi-latex-' + version

try {
  // 在临时目录编译，确保 ZIP 内只有用户试用所需的文件。
  const packagePath = join(tempDirectory, 'package')
  const buildPath = join(tempDirectory, 'build')
  mkdirSync(packagePath)
  mkdirSync(buildPath)
  for (const file of files) {
    const sourcePath =
      file === 'LICENSE' ? fileURLToPath(new URL('../LICENSE', import.meta.url)) : join(packageDirectory, file)
    copyFileSync(sourcePath, join(packagePath, file))
  }
  copyFileSync(join(packageDirectory, 'regression.tex'), join(buildPath, 'regression.tex'))

  for (const engine of ['pdflatex', 'xelatex', 'lualatex']) {
    for (const document of ['example', 'regression']) {
      const input = document === 'example' ? 'example.tex' : join(buildPath, 'regression.tex')
      try {
        execFileSync(
          engine,
          [
            '-no-shell-escape',
            '-halt-on-error',
            '-interaction=nonstopmode',
            '-output-directory=' + buildPath,
            '-jobname=' + engine + '-' + document,
            input,
          ],
          { cwd: packagePath, encoding: 'utf8' },
        )
      } catch (error) {
        if (error.stdout) process.stderr.write(error.stdout)
        if (error.stderr) process.stderr.write(error.stderr)
        throw new Error(engine + ' 无法编译 ' + input, { cause: error })
      }
      console.log(engine + ' 通过 ' + document + '.tex')
    }
  }

  execFileSync('zip', ['-q', '-X', join(tempDirectory, asset + '.zip'), ...files], { cwd: packagePath })
  mkdirSync(outputDirectory, { recursive: true })
  copyFileSync(join(tempDirectory, asset + '.zip'), join(outputDirectory, asset + '.zip'))
  copyFileSync(join(buildPath, 'xelatex-example.pdf'), join(outputDirectory, asset + '.pdf'))
  // 发布时同时提供宏包与示例的单文件附件，避免老师必须下载并解压 ZIP。
  copyFileSync(join(packageDirectory, 'shushi.sty'), join(outputDirectory, 'shushi.sty'))
  copyFileSync(join(packageDirectory, 'example.tex'), join(outputDirectory, 'example.tex'))
  // MathJax 插件是独立附件，不放入 LaTeX 压缩包。
  copyFileSync(
    fileURLToPath(new URL('../dist/mathjax/shushi-mathjax.js', import.meta.url)),
    join(outputDirectory, 'shushi-mathjax.js'),
  )
  console.log('已生成 dist/latex/' + asset + '.zip、示例 PDF、宏包及插件单文件')
} finally {
  rmSync(tempDirectory, { recursive: true, force: true })
}
