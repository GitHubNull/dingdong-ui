import { describe, expect, it } from 'vitest'
import { FONT_SIZES, stepFontSize } from '@/components/ui/display/httpUtils/httpFontSizes'

describe('stepFontSize', () => {
  it('按档位双向步进', () => {
    expect(FONT_SIZES).toEqual([12, 13, 14, 16, 18])
    expect(stepFontSize(13, 1)).toBe(14)
    expect(stepFontSize(14, 1)).toBe(16)
    expect(stepFontSize(16, -1)).toBe(14)
    expect(stepFontSize(14, -1)).toBe(13)
  })

  it('边界夹取到首尾档', () => {
    expect(stepFontSize(18, 1)).toBe(18)
    expect(stepFontSize(12, -1)).toBe(12)
  })

  it('非档位值取最近档', () => {
    expect(stepFontSize(15, 1)).toBe(16)
    expect(stepFontSize(10, 1)).toBe(12)
    expect(stepFontSize(99, -1)).toBe(18)
  })
})
