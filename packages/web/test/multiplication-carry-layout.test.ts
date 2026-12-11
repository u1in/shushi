import { describe, expect, it } from 'vitest'
import { computeMultiplication } from '@u1in/shushi-calculators'
import { createMultiplicationGridScene, createMultiplicationMacroSource } from '@u1in/shushi-layout'
import type { GridElement, GridTextContent } from '@u1in/shushi-grid'

/** 乘法进位的跨横线锚点规则，防止 RB 再次落到横线后的下一行。 */
describe('乘法进位布局', () => {
  it('第 0 步只显示操作数和乘法横线，不显示任何部分积', () => {
    const multiplication = computeMultiplication('97', '89')
    const settings = {
      cellWidth: 30,
      rowHeight: 46,
      fontSizeRatio: 1,
      showGuideGrid: false,
      uniformMultiplicationBars: false,
      showCarrySteps: true,
      visibleStepCount: 0,
    }
    const scene = createMultiplicationGridScene(multiplication, settings)

    expect(scene.elements.filter(({ content }) => content.kind === 'line')).toHaveLength(1)
    expect(
      scene.elements.filter(
        ({ content, position }) => content.kind === 'text' && position.kind === 'cell' && position.row > 1,
      ),
    ).toHaveLength(0)
  })

  it('隐藏最低位零部分积后，首个可见部分积的进位仍位于横线上方', () => {
    const multiplication = computeMultiplication('97', '20', { useTrailingZeroShortcut: false })
    const source = createMultiplicationMacroSource(multiplication, {
      cellWidth: 30,
      rowHeight: 46,
      fontSizeRatio: 1,
      showGuideGrid: false,
      uniformMultiplicationBars: false,
      showCarrySteps: true,
    })

    expect(source).toContain('RB("1")')
    expect(source).not.toContain('RT("1")')
  })

  it('常规进位使用 RT，横线后的首行和最终积进位使用上行 RB', () => {
    const multiplication = computeMultiplication('97', '89')
    const settings = {
      cellWidth: 30,
      rowHeight: 46,
      fontSizeRatio: 1,
      showGuideGrid: false,
      uniformMultiplicationBars: false,
      showCarrySteps: true,
    }
    const source = createMultiplicationMacroSource(multiplication, settings)
    const scene = createMultiplicationGridScene(multiplication, settings)
    const carries = scene.elements.filter(
      (element): element is GridElement & { content: GridTextContent } =>
        element.content.kind === 'text' && element.content.fontSizeRatio === 0.42,
    )

    expect(source).toContain('RT(')
    expect(source).toContain('RB(')
    expect(carries).toHaveLength(4)
    carries.forEach(({ position, content }) => {
      expect(position.kind).toBe('cell')
      expect(content.fontSizeRatio).toBe(0.42)
    })
    expect(carries.filter(({ content }) => content.verticalAlign === 'top')).toHaveLength(1)
    expect(carries.filter(({ content }) => content.verticalAlign === 'bottom')).toHaveLength(3)
  })
})
