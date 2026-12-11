import { describe, expect, it } from 'vitest'
import { shushiCore } from '@u1in/shushi-core'
import { galleryExampleElementIds } from '@u1in/shushi-docs/gallery'

/** 图例 ID 与页面固定算例共同维护，避免源码不再带样式 token 后线框悄然失效。 */
describe('图例示例与真实场景', () => {
  it('每个图例元素 ID 都存在于对应算例中', () => {
    const scenes = {
      addition: shushiCore({ operation: 'addition', values: ['1.2', '3.04'] }).scene,
      subtraction: shushiCore({ operation: 'subtraction', operands: ['502', '137'] }).scene,
      multiplication: shushiCore({ operation: 'multiplication', operands: ['1.2', '3.4'] }).scene,
      division: shushiCore({
        operation: 'division',
        divisor: '25',
        dividend: '10230',
        calculation: { maxDecimalDigits: 24 },
      }).scene,
      'short-division': shushiCore({
        operation: 'shortDivision',
        mode: 'baseConversion',
        values: ['13'],
        targetBase: 2,
        settings: { showRemainders: true },
      }).scene,
    }
    Object.entries(galleryExampleElementIds).forEach(([label, ids]) => {
      const operation = label.split('.')[0] as keyof typeof scenes
      const existing = new Set(scenes[operation].elements.map(({ id }) => id))
      ids.forEach((id) => expect(existing.has(id), `${label}: ${id}`).toBe(true))
    })
    expect(scenes['short-division'].elements.find(({ id }) => id === 'macro-div-separator-0')?.position).toMatchObject({
      edge: 'left',
    })
    expect(scenes['short-division'].elements.find(({ id }) => id === 'macro-div-bar-0')?.position).toMatchObject({
      edge: 'bottom',
    })
  })
})
