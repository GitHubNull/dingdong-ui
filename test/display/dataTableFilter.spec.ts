// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  applyFilters,
  cloneFilters,
  defaultMatchMode,
  getFilterMeta,
  hasActiveFilter,
  isEmptyFilterValue,
  isFilterMeta
} from '@/components/ui/display/dataTableFilter'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const rows = [
  { name: 'Alice', age: 30, city: 'Beijing' },
  { name: 'Bob', age: 25, city: 'Shanghai' },
  { name: 'Carol', age: 35, city: 'Beijing' }
]

const columns = [
  { field: 'name' },
  { field: 'age', dataType: 'numeric' },
  { field: 'city' }
]

describe('dataTableFilter', () => {
  it('defaultMatchMode 按数据类型取默认模式', () => {
    expect(defaultMatchMode('numeric')).toBe('equals')
    expect(defaultMatchMode('date')).toBe('dateIs')
    expect(defaultMatchMode('boolean')).toBe('equals')
    expect(defaultMatchMode(undefined)).toBe('contains')
  })

  it('isEmptyFilterValue 覆盖空串/null/空数组', () => {
    expect(isEmptyFilterValue('')).toBe(true)
    expect(isEmptyFilterValue(null)).toBe(true)
    expect(isEmptyFilterValue([])).toBe(true)
    expect(isEmptyFilterValue([''])).toBe(true)
    expect(isEmptyFilterValue('x')).toBe(false)
    expect(isEmptyFilterValue(0)).toBe(false)
  })

  it('单值列筛选按列配置匹配', () => {
    const result = applyFilters(rows, { city: { value: 'bei', matchMode: 'contains' } }, { columns })
    expect(result.map(r => r.name)).toEqual(['Alice', 'Carol'])
  })

  it('全局筛选走 globalFilterFields 任一命中', () => {
    const result = applyFilters(
      rows,
      { global: { value: 'shanghai', matchMode: 'contains' } },
      { columns, globalFilterFields: ['name', 'city'] }
    )
    expect(result.map(r => r.name)).toEqual(['Bob'])
  })

  it('多约束 and / or 组合', () => {
    const andResult = applyFilters(
      rows,
      { age: { operator: 'and', constraints: [{ value: 30, matchMode: 'gte' }, { value: 32, matchMode: 'lte' }] } },
      { columns }
    )
    expect(andResult.map(r => r.name)).toEqual(['Alice'])

    const orResult = applyFilters(
      rows,
      { age: { operator: 'or', constraints: [{ value: 25, matchMode: 'equals' }, { value: 35, matchMode: 'equals' }] } },
      { columns }
    )
    expect(orResult.map(r => r.name)).toEqual(['Bob', 'Carol'])
  })

  it('空约束被忽略', () => {
    const result = applyFilters(
      rows,
      { age: { operator: 'and', constraints: [{ value: '', matchMode: 'gte' }] } },
      { columns }
    )
    expect(result).toHaveLength(3)
  })

  it('getFilterMeta 归一化单值与多约束', () => {
    expect(getFilterMeta({ city: { value: 'x', matchMode: 'contains' } }, 'city')).toEqual({
      operator: 'and',
      constraints: [{ value: 'x', matchMode: 'contains' }]
    })
    expect(getFilterMeta(undefined, 'city')).toEqual({ operator: 'and', constraints: [] })
  })

  it('cloneFilters 深拷贝不共享引用', () => {
    const source = { age: { operator: 'and' as const, constraints: [{ value: 1, matchMode: 'gte' }] } }
    const cloned = cloneFilters(source)
    expect(cloned).toEqual(source)
    expect(cloned.age).not.toBe(source.age)
    expect(isFilterMeta(cloned.age)).toBe(true)
  })

  it('hasActiveFilter 检测有效筛选', () => {
    expect(hasActiveFilter({ city: { value: 'x', matchMode: 'contains' } })).toBe(true)
    expect(hasActiveFilter({ city: { value: '', matchMode: 'contains' } })).toBe(false)
    expect(hasActiveFilter({ age: { constraints: [{ value: null, matchMode: 'equals' }] } })).toBe(false)
    expect(hasActiveFilter(undefined)).toBe(false)
  })
})
