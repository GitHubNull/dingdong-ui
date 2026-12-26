/**
 * 数字键盘字形映射（纯函数）
 *
 * 逐位映射：v-model 值恒为阿拉伯数字串，键帽与显示屏按所选字形系统逐位替换。
 * 罗马字形无 0，按学界惯例用 N（nulla）。
 */
export type NumberPadNumerals = 'arabic' | 'chinese' | 'chinese-formal' | 'roman'

export const NUMBER_PAD_SYSTEMS: NumberPadNumerals[] = ['arabic', 'chinese', 'chinese-formal', 'roman']

const GLYPHS: Record<NumberPadNumerals, string[]> = {
  arabic: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  chinese: ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'],
  'chinese-formal': ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'],
  roman: ['N', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ']
}

export function padGlyphs(system: NumberPadNumerals): string[] {
  return GLYPHS[system]
}

/** 取字符串中的数字位（0-9），其余字符丢弃 */
export function padDigits(text: string): string {
  return text.replace(/\D/g, '')
}

/** 取数字键盘合法值：保留数字位与第一个小数点，其余字符丢弃 */
export function normalizePadText(text: string): string {
  let out = ''
  let hasDot = false
  for (const ch of text) {
    if (ch >= '0' && ch <= '9') out += ch
    else if (ch === '.' && !hasDot) {
      out += '.'
      hasDot = true
    }
  }
  return out
}

/** 逐位转换数字串为指定字形；非数字字符原样保留 */
export function convertDigits(text: string, system: NumberPadNumerals): string {
  const glyphs = GLYPHS[system]
  let out = ''
  for (const ch of text) {
    out += ch >= '0' && ch <= '9' ? glyphs[ch.charCodeAt(0) - 48] : ch
  }
  return out
}
