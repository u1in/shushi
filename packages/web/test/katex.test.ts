import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { createKatexMacros, minifyMacroForCopy, renderKatexGrid, shushi } from '@u1in/shushi-core'

const render = (formula: string): string =>
  katex.renderToString(formula, { macros: createKatexMacros(), trust: false, throwOnError: true, strict: 'error' })

describe('KaTeX 竖式宏', () => {
  it('注册两个局部宏，并与周围公式混排', () => {
    const formula = String.raw`x+\shushi{356+278}=\shushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}`
    const output = render(formula)
    expect(output.match(/<mpadded height=".+?"/g)?.length).toBeGreaterThan(2)
    expect(output).toContain('<mi>x</mi>')
    expect(output).toContain('<mo>=</mo>')
    expect(output).toContain('mathbackground=')
    expect(output).toContain('mathcolor=')
    expect(createKatexMacros()).not.toBe(createKatexMacros())
    for (const legacy of [String.raw`\Shushi{1+2}`, String.raw`\ShushiMacro{1,2;}`]) {
      expect(() => render(legacy)).toThrow(/Undefined control sequence/)
    }
    expect(() => katex.renderToString(String.raw`\shushi{1+2}`)).toThrow(/Undefined control sequence/)
  })

  it.each(['302-178', '1.5*1.05', '12.6/0.3', '|12 18', '(13)2', '12+3*4'])(
    '能排版 %s 的公式入口和对应的最简宏',
    (expression) => {
      const source = minifyMacroForCopy(shushi(expression, { calculation: { maxDecimalDigits: 5 } }).source)
      const output = render('\\shushi{' + expression + '}')
      const manual = render('\\shushiMacro{' + source + '}')
      const removeAnnotation = (html: string): string => html.replace(/<annotation[^>]*>.*?<\/annotation>/s, '')
      expect(removeAnnotation(manual)).toBe(removeAnnotation(output))
    },
  )

  it('支持直接把场景转换为 KaTeX 源码', () => {
    const source = renderKatexGrid(shushi('12+9').scene)
    expect(katex.renderToString(source, { throwOnError: true, strict: 'error' })).toContain('katex')
  })

  it('支持小数模式、整数商余数和连续渲染时的独立设置', () => {
    const macros = createKatexMacros()
    const mathml = (source: string): string => {
      const output = katex.renderToString(source, { macros, output: 'mathml', strict: 'error' })
      return output.slice(0, output.indexOf('<annotation'))
    }
    const defaultDivision = mathml(String.raw`\shushi{1/3}`)
    expect(defaultDivision).toBe(mathml(String.raw`\shushi[max-decimal-digits=5]{1/3}`))
    expect(defaultDivision).not.toBe(mathml(String.raw`\shushi[max-decimal-digits=2]{1/3}`))
    expect(mathml(String.raw`\shushi[division=remainder]{17/5}`)).toBe(
      mathml(String.raw`\shushi[max-decimal-digits=0]{17/5}`),
    )
    expect(defaultDivision).toBe(mathml(String.raw`\shushi{1/3}`))
  })

  it('将网格文字作为字面量处理并报告无效输入', () => {
    const output = render(String.raw`\shushiMacro{MM("a\#1 \& \% \{b\} \\href");}`)
    expect(output).toContain('href')
    expect(output).not.toContain('<a ')
    expect(() => render(String.raw`\shushi[division=unknown]{1/3}`)).toThrow(/无效/)
    expect(() => render(String.raw`\shushi{1/0}`)).toThrow()
    expect(() => render(String.raw`\shushi x`)).toThrow(/花括号/)
    expect(() => render(String.raw`\shushiMacro{GRID(}`)).toThrow()
  })
})
