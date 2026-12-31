/// <reference types="node" />

export interface MacroImageOptions {
  /** 输出格式，默认 svg。 */
  format?: 'svg' | 'png'
  /** PNG 附加字体文件，适用于系统未安装中文字体等场景。 */
  fontFiles?: string[]
}

/** 将一段宏源码导出为完整 SVG 或 PNG 图片字节。 */
export declare const renderMacroImage: (source: string, options?: MacroImageOptions) => Promise<Buffer>
