import { compileMacro } from '@u1in/shushi-macro'
import { renderKatexGrid } from '@u1in/shushi-renderers'
import { shushi } from './vertical-arithmetic'

interface KatexMacroContext {
  consumeSpaces(): void
  future(): { text: string }
  consumeArg(delimiters?: string[]): { tokens: { text: string }[] }
}

const readArgument = (context: KatexMacroContext, delimiters?: string[]): string =>
  context
    .consumeArg(delimiters)
    .tokens.slice()
    .reverse()
    .map(({ text }) => text)
    .join('')

const readBracedArgument = (context: KatexMacroContext, command: string): string => {
  context.consumeSpaces()
  if (context.future().text !== '{') throw new Error(command + ' 需要用花括号包住参数。')
  return readArgument(context)
}

const readDivisionLimit = (context: KatexMacroContext): number => {
  context.consumeSpaces()
  if (context.future().text !== '[') return 5
  const source = readArgument(context, [']']).slice(1)
  let maxDecimalDigits = 5
  let remainder = false
  for (const option of source.trim() ? source.split(',') : []) {
    const [name, value, ...extra] = option.split('=').map((part) => part.trim())
    if (extra.length === 0 && name === 'division' && (value === 'remainder' || value === 'decimal')) {
      remainder = value === 'remainder'
    } else if (
      extra.length === 0 &&
      name === 'max-decimal-digits' &&
      /^\d+$/.test(value) &&
      Number.isSafeInteger(Number(value))
    ) {
      maxDecimalDigits = Number(value)
    } else {
      throw new Error('无效的 \\Shushi 选项 ' + option.trim())
    }
  }
  return remainder ? 0 : maxDecimalDigits
}

/** 每次为 KaTeX 准备独立的宏表，宿主可与自己的 macros 配置合并。 */
export const createKatexMacros = (): Record<'\\Shushi' | '\\ShushiMacro', (context: object) => string> => ({
  '\\Shushi': (context) => {
    // 把对 KaTeX MacroExpander 的依赖限制在取参处，计算和网格渲染独立执行。
    const reader = context as KatexMacroContext
    const maxDecimalDigits = readDivisionLimit(reader)
    const expression = readBracedArgument(reader, '\\Shushi')
      .replace(/\\times\s*/g, '*')
      .replace(/\\div\s*/g, '/')
      .replace(/−/g, '-')
    return renderKatexGrid(shushi(expression, { calculation: { maxDecimalDigits } }).scene)
  },
  '\\ShushiMacro': (context) => {
    const source = readBracedArgument(context as KatexMacroContext, '\\ShushiMacro').replace(/\\([{}$%#&_])/g, '$1')
    return renderKatexGrid(compileMacro(source))
  },
})
