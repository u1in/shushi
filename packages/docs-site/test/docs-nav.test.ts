import { describe, expect, test } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'
import { cliQuickStart } from '../../docs/src/cli-quick-start'
import { katexQuickStart } from '../../docs/src/katex-quick-start'
import { mathjaxQuickStart } from '../../docs/src/mathjax-quick-start'
import { createDocSidebar, docCategories, docHeroActions, docNavbar, docScenarios } from '../src/navigation'

const docsRoot = resolve(process.cwd(), '../docs')

/** 把 VuePress 路由转换为文档包中的 Markdown 源文件。 */
const routeToFile = (route: string): string => {
  const path = route.split('#')[0].split('?')[0]
  if (path === '/') return join(docsRoot, 'index.md')
  const relative = path.replace(/^\//, '').replace(/\/$/, '')
  return path.endsWith('/') ? join(docsRoot, relative, 'index.md') : join(docsRoot, `${relative}.md`)
}

const collectLinks = (items: unknown[]): string[] => {
  const links: string[] = []
  for (const item of items) {
    if (!item || typeof item !== 'object') continue
    const entry = item as { link?: string; children?: unknown[] }
    if (entry.link && !/^https?:\/\//.test(entry.link)) links.push(entry.link)
    if (entry.children) links.push(...collectLinks(entry.children))
  }
  return links
}

const linkedMarkdownFiles = (filePath: string): string[] => {
  const content = readFileSync(filePath, 'utf8')
  return [...content.matchAll(/\]\(([^)\s]+?\.md)(?:#[^)]*)?\)/g)]
    .filter((match) => !/^https?:\/\//.test(match[1]))
    .map((match) => resolve(dirname(filePath), match[1]))
}

describe('文档站导航', () => {
  test('CLI 首页标签与教程使用相同的安装命令和直接传参示例', () => {
    const homeSource = readFileSync(resolve(process.cwd(), 'src/components/DocsHomeExperience.vue'), 'utf8')
    expect(homeSource).toContain('cli: cliQuickStart')
    expect(cliQuickStart.links.some(({ link }) => link === '/tutorials/cli')).toBe(true)
    const tutorial = readFileSync(routeToFile('/tutorials/cli'), 'utf8')
    expect(tutorial).toContain(cliQuickStart.install)
    expect(tutorial).toContain(cliQuickStart.usage)
  })

  test('KaTeX 首页标签提供可渲染的算式示例和参考入口', () => {
    const homeSource = readFileSync(resolve(process.cwd(), 'src/components/DocsHomeExperience.vue'), 'utf8')
    expect(homeSource).toContain('katex: katexQuickStart')
    expect(katexQuickStart.install).toBe('npm install katex @u1in/shushi-core')
    const formula = katexQuickStart.usage.match(/String\.raw`([^`]*)`/)?.[1]
    expect(formula).toBe(String.raw`\shushi{356+278}`)
    expect(katex.renderToString(formula!, { macros: createKatexMacros(), throwOnError: true })).toContain('katex')
    for (const { link } of katexQuickStart.links) expect(existsSync(routeToFile(link))).toBe(true)
  })

  test('MathJax 首页快速开始使用可加载的组件配置，并通往教程', () => {
    const configSource = mathjaxQuickStart.usage.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1]
    expect(configSource).toBeTruthy()
    const context = {
      window: {} as {
        MathJax?: { loader: { paths: { shushi: string }; load: string[] }; tex: { packages: { '[+]': string[] } } }
      },
    }
    runInNewContext(configSource!, context)
    expect(context.window.MathJax?.loader.paths.shushi).toBe('.')
    expect(context.window.MathJax?.loader.load).toContain('[shushi]/shushi-mathjax.js')
    expect(context.window.MathJax?.tex.packages['[+]']).toContain('shushi')
    expect(mathjaxQuickStart.usage).toContain('mathjax@4/tex-svg.js')
    expect(mathjaxQuickStart.usage).toContain('\\shushi{356+278}')
    expect(mathjaxQuickStart.links.some(({ link }) => link === '/tutorials/mathjax')).toBe(true)
    expect(existsSync(routeToFile('/tutorials/mathjax'))).toBe(true)
  })

  test('导航、侧边栏和首页场景链接都指向存在的文档页面', () => {
    const routes = [
      ...docCategories,
      ...docNavbar,
      ...docHeroActions,
      ...docScenarios.flatMap(({ overview, items }) => [overview, ...items]),
      ...Object.values(createDocSidebar()).flatMap((items) => collectLinks(items)),
    ]
      .map((item) => (typeof item === 'string' ? item : item.link))
      .filter((link): link is string => Boolean(link) && !/^https?:\/\//.test(link))
    expect(routes.length).toBeGreaterThan(50)
    for (const route of routes) {
      expect(existsSync(routeToFile(route)), `无效的文档路由：${route}`).toBe(true)
    }
  })

  test('侧边栏不重复顶部导航的一级栏目', () => {
    for (const items of Object.values(createDocSidebar())) {
      const groupTexts = items
        .filter((item): item is { text?: string } => Boolean(item) && typeof item === 'object')
        .map((item) => item.text)
      expect(groupTexts).not.toContain('文档分类')
    }
  })

  test('参考区共享同一棵可展开的导航树', () => {
    type SidebarNode = { text?: string; link?: string; children?: SidebarNode[] }
    const sidebar = createDocSidebar()
    const reference = JSON.parse(JSON.stringify(sidebar['/reference/'])) as SidebarNode[]
    expect(JSON.stringify(sidebar['/technical/'])).toBe(JSON.stringify(reference))
    expect(JSON.stringify(sidebar['/macro/'])).toBe(JSON.stringify(reference))
    expect(JSON.stringify(sidebar['/gallery/'])).toBe(JSON.stringify(reference))

    const root = reference.find((item) => item.text === '参考')
    const api = root?.children?.find((item) => item.text === 'API 参考')
    expect(api?.link).toBe('/technical/api/shushi')
    const common = api?.children?.find((item) => item.text === '常用 API')
    expect(common?.children?.some((item) => item.text === 'shushi')).toBe(true)
    const macro = root?.children?.find((item) => item.text === '宏语言参考')
    expect(macro?.children?.some((item) => item.text === '快速开始')).toBe(true)
    const gallery = root?.children?.find((item) => item.text === '图例文档')
    expect(gallery?.children?.some((item) => item.text === '加法竖式元素')).toBe(true)
  })

  test('文档内相对的 Markdown 链接都能落到真实文件', () => {
    const markdownFiles: string[] = []
    const walk = (directory: string): void => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        if (entry.name === '.vuepress' || entry.name === 'node_modules') continue
        const fullPath = join(directory, entry.name)
        if (entry.isDirectory()) {
          walk(fullPath)
        } else if (entry.isFile() && entry.name.endsWith('.md')) {
          markdownFiles.push(fullPath)
        }
      }
    }
    walk(docsRoot)
    for (const file of markdownFiles) {
      for (const target of linkedMarkdownFiles(file)) {
        expect(existsSync(target), `${file} 指向不存在的 ${target}`).toBe(true)
      }
    }
  })

  test('每个分类总览页都能到达本分类的全部页面', () => {
    const tutorialIndex = join(docsRoot, 'tutorials/index.md')
    expect(linkedMarkdownFiles(tutorialIndex)).toEqual(
      expect.arrayContaining([
        join(docsRoot, 'latex.md'),
        join(docsRoot, 'tutorials/web-api.md'),
        join(docsRoot, 'tutorials/mathjax.md'),
        join(docsRoot, 'tutorials/cli.md'),
      ]),
    )

    const guideIndex = join(docsRoot, 'guides/index.md')
    const guidePages = readdirSync(join(docsRoot, 'guides'))
      .filter((name) => name.endsWith('.md') && name !== 'index.md')
      .map((name) => join(docsRoot, 'guides', name))
    expect(linkedMarkdownFiles(guideIndex)).toEqual(expect.arrayContaining(guidePages))

    const explainIndex = join(docsRoot, 'explain/index.md')
    const explainPages = readdirSync(join(docsRoot, 'explain'))
      .filter((name) => name.endsWith('.md') && name !== 'index.md')
      .map((name) => join(docsRoot, 'explain', name))
    expect(linkedMarkdownFiles(explainIndex)).toEqual(expect.arrayContaining(explainPages))

    const referenceIndex = join(docsRoot, 'reference/index.md')
    expect(linkedMarkdownFiles(referenceIndex)).toEqual(
      expect.arrayContaining([
        join(docsRoot, 'reference/latex-package.md'),
        join(docsRoot, 'technical/api/shushi.md'),
        join(docsRoot, 'macro/快速开始.md'),
        join(docsRoot, 'gallery/加法.md'),
      ]),
    )
  })
})
