import type { MacroStyle } from './types'

/**
 * autoColor 的固定语义主题。
 *
 * 主题只按图元语义分配颜色，不再按 ROW 预生成 40 组色板。颜色在宏编译阶段
 * 写入 GridScene，因此 DOM、SVG 和 SVG 字符串始终共享同一份确定的视觉配置。
 */
export interface AutoColorTheme {
  /** 普通数字与未分类文字。 */
  text: string
  /** RB(text) 进位提示。 */
  carry: string
  /** MT/MTD 借位提示。 */
  borrow: string
  /** 所有运算符。 */
  operator: string
  /** DOT 与小数点。 */
  decimal: string
  /** STRIKE 删除线。 */
  strike: string
  /** 普通横线、边框和短除法分割线。 */
  rule: MacroStyle
  /** BRACKET 厂字弯与厂字横。 */
  bracketRule: MacroStyle
}

/** 内置默认主题，也作为首页颜色编辑器的初始值。 */
export const AUTO_COLOR_THEME_FALLBACK: AutoColorTheme = {
  // 数字和线条以中性色为主，让蓝、绿、暗红和梅紫集中标记辅助信息。
  // 小字号的进位、借位和小数点在白底上保留至少 6:1 的对比度。
  text: '#25282d',
  carry: '#285d98',
  borrow: '#2f694b',
  operator: '#9a4045',
  decimal: '#69355f',
  strike: '#6e7379',
  rule: { color: '#4c5158', thickness: 2 },
  bracketRule: { color: '#344d62', thickness: 2 },
}

/** 默认自动配色主题；颜色通过 JavaScript 配置固定写入 GridScene。 */
export const AUTO_COLOR_THEME: AutoColorTheme = {
  text: AUTO_COLOR_THEME_FALLBACK.text,
  carry: AUTO_COLOR_THEME_FALLBACK.carry,
  borrow: AUTO_COLOR_THEME_FALLBACK.borrow,
  operator: AUTO_COLOR_THEME_FALLBACK.operator,
  decimal: AUTO_COLOR_THEME_FALLBACK.decimal,
  strike: AUTO_COLOR_THEME_FALLBACK.strike,
  rule: { ...AUTO_COLOR_THEME_FALLBACK.rule },
  bracketRule: { ...AUTO_COLOR_THEME_FALLBACK.bracketRule },
}

const OPERATOR_TEXTS = new Set(['+', '-', '−', '×', '*', '÷', '/'])

export const getAutoTextColor = (theme: AutoColorTheme): string => theme.text
export const getAutoCarryColor = (theme: AutoColorTheme): string => theme.carry
export const getAutoBorrowColor = (theme: AutoColorTheme): string => theme.borrow

export const getAutoOperatorColor = (theme: AutoColorTheme, text: string): string | undefined =>
  OPERATOR_TEXTS.has(text) ? theme.operator : undefined
