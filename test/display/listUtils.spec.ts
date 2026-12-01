// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  clampFirst,
  compareValues,
  deepEquals,
  filterList,
  getItemKey,
  matchValue,
  pageCountOf,
  paginateSlice,
  resolveFieldValue,
  sortByMeta
} from '@/components/ui/display/listUtils'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('listUtils', () => {
  it('resolveFieldValue 支持点路径与函数取值', () => {
    const data = { user: { name: 'Tom' }, list: [{ id: 1 }] }
    expect(resolveFieldValue(data, 'user.name')).toBe('Tom')
    expect(resolveFieldValue(data, 'list.0.id')).toBe(1)
    expect(resolveFieldValue(data, 'user.missing.deep')).toBeUndefined()
    expect(resolveFieldValue(data, d => d.user.name.toUpperCase())).toBe('TOM')
    expect(resolveFieldValue(data, null)).toBeUndefined()
  })

  it('getItemKey 缺省回退索引，dataKey 支持函数', () => {
    expect(getItemKey({ id: 7 }, 3)).toBe(3)
    expect(getItemKey({ id: 7 }, 3, 'id')).toBe('7')
    expect(getItemKey({ id: 7 }, 3, d => d.id * 2)).toBe('14')
  })

  it('compareValues 空值恒排前，数字/日期/布尔按值比较', () => {
    expect(compareValues(null, 1)).toBe(-1)
    expect(compareValues(1, undefined)).toBe(1)
    expect(compareValues(null, null)).toBe(0)
    expect(compareValues(2, 10)).toBeLessThan(0)
    expect(compareValues(new Date(2020, 0, 1), new Date(2021, 0, 1))).toBeLessThan(0)
    expect(compareValues(false, true)).toBeLessThan(0)
    expect(compareValues('item2', 'item10')).toBeLessThan(0)
  })

  it('sortByMeta 多字段稳定排序且跳过 order 为 0/null 的字段', () => {
    const rows = [
      { a: 1, b: 'x' },
      { a: 1, b: 'y' },
      { a: 2, b: 'x' }
    ]
    expect(sortByMeta(rows, [{ field: 'a', order: 1 }, { field: 'b', order: -1 }]).map(r => `${r.a}${r.b}`)).toEqual([
      '1y',
      '1x',
      '2x'
    ])
    expect(sortByMeta(rows, [{ field: 'a', order: 0 }])).toEqual(rows)
    expect(sortByMeta(rows, [])).toEqual(rows)
  })

  it('sortByMeta 不修改原数组，nullSortOrder 控制空值位置', () => {
    const rows = [{ v: null }, { v: 1 }]
    const sorted = sortByMeta(rows, [{ field: 'v', order: 1 }])
    expect(sorted[0].v).toBeNull()
    const flipped = sortByMeta(rows, [{ field: 'v', order: 1 }], { nullSortOrder: -1 })
    expect(flipped[0].v).toBe(1)
    expect(rows[0].v).toBeNull()
  })

  it('paginateSlice / pageCountOf / clampFirst', () => {
    const items = Array.from({ length: 25 }, (_, i) => i)
    expect(paginateSlice(items, 10, 10)).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
    expect(paginateSlice(items, 0, 0)).toHaveLength(25)
    expect(pageCountOf(25, 10)).toBe(3)
    expect(pageCountOf(0, 10)).toBe(0)
    expect(clampFirst(30, 10, 25)).toBe(20)
    expect(clampFirst(-5, 10, 25)).toBe(0)
  })

  it('matchValue 覆盖常用匹配模式', () => {
    expect(matchValue('Hello World', 'hello', 'contains')).toBe(true)
    expect(matchValue('Hello', 'hell', 'startsWith')).toBe(true)
    expect(matchValue('Hello', 'lo', 'endsWith')).toBe(true)
    expect(matchValue('Hello', 'x', 'notContains')).toBe(true)
    expect(matchValue(5, 5, 'equals')).toBe(true)
    expect(matchValue(5, 6, 'notEquals')).toBe(true)
    expect(matchValue(5, 6, 'lt')).toBe(true)
    expect(matchValue(5, 5, 'lte')).toBe(true)
    expect(matchValue(7, 6, 'gt')).toBe(true)
    expect(matchValue(7, 7, 'gte')).toBe(true)
    expect(matchValue(5, [3, 5, 9], 'in')).toBe(true)
    expect(matchValue(5, [4, 6], 'between')).toBe(true)
    expect(matchValue(5, [6, 8], 'between')).toBe(false)
    expect(matchValue(new Date(2024, 5, 1), new Date(2024, 5, 1), 'dateIs')).toBe(true)
    expect(matchValue(new Date(2024, 5, 1), new Date(2024, 5, 2), 'dateBefore')).toBe(true)
    expect(matchValue(new Date(2024, 5, 3), new Date(2024, 5, 2), 'dateAfter')).toBe(true)
    expect(matchValue('anything', '', 'contains')).toBe(true)
  })

  it('filterList 多字段任一命中即保留', () => {
    const rows = [
      { name: 'Alpha', code: 'A1' },
      { name: 'Beta', code: 'B2' }
    ]
    expect(filterList(rows, { query: 'a1', fields: ['name', 'code'] })).toHaveLength(1)
    expect(filterList(rows, { query: '', fields: ['name'] })).toHaveLength(2)
    expect(filterList(rows, { query: 'x', fields: [] })).toHaveLength(2)
  })

  it('deepEquals 深度比较对象/数组/日期', () => {
    expect(deepEquals({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true)
    expect(deepEquals({ a: 1 }, { a: 1, b: 2 })).toBe(false)
    expect(deepEquals(new Date(2024, 0, 1), new Date(2024, 0, 1))).toBe(true)
    expect(deepEquals(null, {})).toBe(false)
  })
})
