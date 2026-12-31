import { compileMacro } from '../dist/macro-entry.js'

/** 导出使用黑色基线。宏显式指定的主题颜色和样式 token 保持原有优先级。 */
export const compileImageScene = (source) => {
  if (typeof source !== 'string' || !source.trim()) throw new Error('请输入宏命令')

  const scene = compileMacro(source)
  const elements = scene.elements.map((element) => {
    const { content, styleToken } = element
    const token = content.kind === 'text' ? (content.styleToken ?? scene.defaultTextStyleToken) : styleToken
    if (content.color !== undefined || (token && content.kind !== 'strike')) return element
    return { ...element, content: { ...content, color: '#000000' } }
  })
  return { ...scene, elements }
}
