import { afterEach, describe, expect, it, vi } from 'vitest'
import { compileMacro, renderDomGrid, renderSvgString } from '@u1in/shushi-core'

/** 最小 DOM 容器用于验证渲染器输出的内联样式，不依赖浏览器的 CSS。 */
class TestElement {
  children: TestElement[] = []
  parentElement: TestElement | null = null
  dataset: Record<string, string> = {}
  style: Record<string, string | ((name: string, value: string) => void)> = {
    setProperty: (name, value) => {
      this.style[name] = value
    },
  }
  className = ''
  textContent = ''
  setAttribute(): void {}
  appendChild(child: TestElement): void {
    child.parentElement = this
    this.children.push(child)
  }
  append(...children: TestElement[]): void {
    children.forEach((child) => this.appendChild(child))
  }
  replaceChildren(...children: TestElement[]): void {
    this.children = []
    this.append(...children)
  }
}

afterEach(() => vi.unstubAllGlobals())

describe('短除法线条渲染', () => {
  it.each([
    { thickness: undefined, expected: 2 },
    { thickness: 4, expected: 4 },
  ])('关闭自动配色时 DOM 与 SVG 的横竖线一致：$expected px', ({ thickness, expected }) => {
    const source = 'GRID(KV(autoColor,false),ROW(2,DIV,VALUE(12)),ROW(VALUE(6)))'
    const original = compileMacro(source)
    const scene = {
      ...original,
      elements: original.elements.map((element) =>
        element.content.kind === 'line' && thickness !== undefined
          ? { ...element, content: { ...element.content, thickness } }
          : element,
      ),
    }
    vi.stubGlobal('document', { createElement: () => new TestElement() })
    const stage = renderDomGrid(scene) as unknown as TestElement
    const lines = stage.children[0].children
    const vertical = lines.find((element) => element.dataset.gridElementId === 'macro-div-separator-0')
    const horizontal = lines.find((element) => element.dataset.gridElementId === 'macro-div-bar-0')
    expect(vertical?.style.width).toBe(`${expected}px`)
    expect(horizontal?.style.height).toBe(`${expected}px`)
    expect(vertical?.style.transform).toBe(`translateX(${-expected / 2}px)`)
    expect(horizontal?.style.transform).toBe(`translateY(${-expected / 2}px)`)

    const svg = renderSvgString(scene)
    const svgLines = svg.match(/<line\b[^>]*>/g) ?? []
    expect(svgLines).toHaveLength(2)
    svgLines.forEach((line) => expect(line).toContain(`stroke-width:${expected}px`))
  })
})
