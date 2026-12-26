import { describe, expect, it } from 'vitest'
import { convertDigits, normalizePadText, padDigits, padGlyphs } from '../../src/components/ui/basic/numberPadNumerals'

describe('padGlyphs', () => {
  it('provides ten glyphs for every system', () => {
    for (const system of ['arabic', 'chinese', 'chinese-formal', 'roman'] as const) {
      expect(padGlyphs(system)).toHaveLength(10)
    }
  })

  it('maps arabic digits to themselves', () => {
    expect(padGlyphs('arabic')).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])
  })

  it('maps simplified Chinese digits', () => {
    expect(padGlyphs('chinese')[5]).toBe('五')
    expect(padGlyphs('chinese')[0]).toBe('〇')
  })

  it('maps formal Chinese digits', () => {
    expect(padGlyphs('chinese-formal')[9]).toBe('玖')
    expect(padGlyphs('chinese-formal')[0]).toBe('零')
  })

  it('uses N for zero in roman numerals', () => {
    expect(padGlyphs('roman')[0]).toBe('N')
    expect(padGlyphs('roman')[9]).toBe('Ⅸ')
  })
})

describe('padDigits', () => {
  it('keeps only 0-9 digits', () => {
    expect(padDigits('a1b2 3')).toBe('123')
    expect(padDigits('')).toBe('')
    expect(padDigits('Ⅷ')).toBe('')
  })
})

describe('normalizePadText', () => {
  it('keeps digits and the first dot only', () => {
    expect(normalizePadText('1.2.3')).toBe('1.23')
    expect(normalizePadText('a1.b2')).toBe('1.2')
    expect(normalizePadText('..5')).toBe('.5')
    expect(normalizePadText('12')).toBe('12')
    expect(normalizePadText('')).toBe('')
  })
})

describe('convertDigits', () => {
  it('converts digit by digit', () => {
    expect(convertDigits('105', 'chinese')).toBe('一〇五')
    expect(convertDigits('105', 'chinese-formal')).toBe('壹零伍')
    expect(convertDigits('105', 'roman')).toBe('ⅠNⅤ')
    expect(convertDigits('2026', 'chinese')).toBe('二〇二六')
  })

  it('leaves non-digit characters untouched', () => {
    expect(convertDigits('1-2', 'roman')).toBe('Ⅰ-Ⅱ')
  })

  it('returns an empty string for empty input', () => {
    expect(convertDigits('', 'arabic')).toBe('')
  })
})
