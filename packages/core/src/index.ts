/**
 * 面向 npm 使用者的统一入口。
 * 领域包仍保持独立边界，这里只汇总稳定的公共 API，避免调用方了解工作区内部拆包方式。
 */
export * from '@u1in/shushi-calculators'
export * from '@u1in/shushi-grid'
export * from '@u1in/shushi-layout'
export * from '@u1in/shushi-macro'
export { renderDomGrid, renderSvgGrid } from '@u1in/shushi-renderers'
export * from './svg-string'
export * from './vertical-arithmetic'

export * from './katex'
export { renderKatexGrid } from '@u1in/shushi-renderers'
