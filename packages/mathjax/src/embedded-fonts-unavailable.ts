/** MathJax 使用宿主字体；插件只请求默认 SVG 字符串，不允许误带内置字体资源。 */
export const createEmbeddedFontStyle = (): never => {
  throw new Error('MathJax 插件不支持将 Shushi 字体嵌入 SVG。')
}
