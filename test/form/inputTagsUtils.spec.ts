// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  addTags,
  filterSuggestions,
  highlightParts,
  isOptionDisabled,
  removeTagAt,
  resolveOptionLabel,
  splitByDelimiter
} from '@/components/ui/form/inputTagsUtils'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('inputTagsUtils', () => {
  it('splitByDelimiter 支持字符串与正则分隔符并去除空段', () => {
    expect(splitByDelimiter('a,b,,c', ',')).toEqual(['a', 'b', 'c'])
    expect(splitByDelimiter('a, b ;c', /[,;]/)).toEqual(['a', 'b', 'c'])
    expect(splitByDelimiter(' single ')).toEqual(['single'])
    expect(splitByDelimiter('', ',')).toEqual([])
  })

  it('addTags 依次校验 empty/minLength/duplicate/max', () => {
    const result = addTags(['ab'], ['', 'x', 'ab', 'bb', 'cc'], { max: 3, minLength: 2 })
    expect(result.tags).toEqual(['ab', 'bb', 'cc'])
    expect(result.added).toEqual(['bb', 'cc'])
    expect(result.rejected).toEqual([
      { value: '', reason: 'empty' },
      { value: 'x', reason: 'minLength' },
      { value: 'ab', reason: 'duplicate' }
    ])
  })

  it('addTags 允许重复与无上限', () => {
    const result = addTags(['a'], ['a', 'a'], { allowDuplicate: true })
    expect(result.tags).toEqual(['a', 'a', 'a'])
  })

  it('removeTagAt 越界返回原样拷贝', () => {
    expect(removeTagAt(['a', 'b'], 1)).toEqual({ tags: ['a'], removed: 'b' })
    expect(removeTagAt(['a'], 5)).toEqual({ tags: ['a'] })
  })

  it('resolveOptionLabel 支持字符串/函数/对象/原始值', () => {
    expect(resolveOptionLabel({ name: 'Tom' }, 'name')).toBe('Tom')
    expect(resolveOptionLabel({ v: 1 }, o => `#${o.v}`)).toBe('#1')
    expect(resolveOptionLabel({ label: 'L' })).toBe('L')
    expect(resolveOptionLabel('plain')).toBe('plain')
    expect(resolveOptionLabel(null)).toBe('')
  })

  it('isOptionDisabled 三种形态', () => {
    expect(isOptionDisabled({ disabled: true })).toBe(true)
    expect(isOptionDisabled({ off: 1 }, 'off')).toBe(true)
    expect(isOptionDisabled({ v: 2 }, o => o.v > 1)).toBe(true)
    expect(isOptionDisabled({ v: 0 })).toBe(false)
  })

  it('filterSuggestions 扁平列表按 query 过滤并标记禁用', () => {
    const groups = filterSuggestions(['Apple', 'Banana', 'Cherry'], 'an')
    expect(groups).toHaveLength(1)
    expect(groups[0].options.map(o => o.value)).toEqual(['Banana'])
    const withDisabled = filterSuggestions([{ label: 'A', disabled: true }, { label: 'B' }], '')
    expect(withDisabled[0].options[0].disabled).toBe(true)
    expect(filterSuggestions(['A'], 'zzz')).toEqual([])
  })

  it('filterSuggestions 分组形态过滤空组', () => {
    const suggestions = [
      { label: 'Fruits', items: ['Apple', 'Banana'] },
      { label: 'Vegetables', items: ['Carrot'] }
    ]
    const groups = filterSuggestions(suggestions, 'ban', {
      optionGroupLabel: 'label',
      optionGroupChildren: 'items'
    })
    expect(groups).toHaveLength(1)
    expect(groups[0].label).toBe('Fruits')
    expect(groups[0].options.map(o => o.value)).toEqual(['Banana'])
  })

  it('highlightParts 拆分命中片段', () => {
    expect(highlightParts('Banana', 'an')).toEqual([
      { text: 'B', match: false },
      { text: 'an', match: true },
      { text: 'an', match: true },
      { text: 'a', match: false }
    ])
    expect(highlightParts('ABC', '')).toEqual([{ text: 'ABC', match: false }])
  })
})
