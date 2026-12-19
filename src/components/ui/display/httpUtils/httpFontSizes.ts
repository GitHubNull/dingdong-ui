/** 报文预览字号档位（px） */
export const FONT_SIZES = [12, 13, 14, 16, 18] as const

export function stepFontSize(current: number, step: 1 | -1): number {
  const exact = FONT_SIZES.findIndex(size => size === current)
  if (exact !== -1) {
    return FONT_SIZES[Math.min(FONT_SIZES.length - 1, Math.max(0, exact + step))]
  }
  if (step === 1) return FONT_SIZES.find(size => size > current) ?? FONT_SIZES[FONT_SIZES.length - 1]
  return [...FONT_SIZES].reverse().find(size => size < current) ?? FONT_SIZES[0]
}
