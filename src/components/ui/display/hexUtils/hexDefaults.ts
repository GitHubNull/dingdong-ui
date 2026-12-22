/** 十六进制视图默认字体与布局常量（库内自持，不依赖宿主应用 store）。 */

export interface HexFontSettings {
  family?: string
  size?: number
  lineHeight?: number
}

/** 默认等宽字体栈（Sarasa Mono SC 由宿主字体样式注册，缺失时回退系统等宽字体）。 */
export const DEFAULT_HEX_FONT_FAMILY =
  'Sarasa Mono SC, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

export const DEFAULT_HEX_FONT_SIZE = 13

export const DEFAULT_HEX_LINE_HEIGHT = 1.4
