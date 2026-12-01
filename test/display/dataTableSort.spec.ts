// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  applySort,
  nextSortOrder,
  resolveInitialSortState,
  toSortMetas,
  toggleMultiSort,
  toggleSingleSort
} from '@/components/ui/display/dataTableSort'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('dataTableSort', () => {
  it('nextSortOrder 按 asc → desc → null(可清除) 循环', () => {
    expect(nextSortOrder(null, true)).toBe(1)
    expect(nextSortOrder(1, true)).toBe(-1)
    expect(nextSortOrder(-1, true)).toBeNull()
    expect(nextSortOrder(-1, false)).toBe(1)
  })

  it('toggleSingleSort 异字段重置为默认方向，清除时清空状态', () => {
    const state = { sortField: 'a', sortOrder: 1 as const, multiSortMeta: null }
    expect(toggleSingleSort(state, 'b', true)).toEqual({ sortField: 'b', sortOrder: 1, multiSortMeta: null })
    expect(toggleSingleSort(state, 'a', true).sortOrder).toBe(-1)
    const cleared = toggleSingleSort({ sortField: 'a', sortOrder: -1, multiSortMeta: null }, 'a', true)
    expect(cleared).toEqual({ sortField: null, sortOrder: null, multiSortMeta: null })
  })

  it('toggleMultiSort 追加新字段并翻转已有字段', () => {
    const empty = { sortField: null, sortOrder: null, multiSortMeta: null }
    const first = toggleMultiSort(empty, 'a', true)
    expect(first.multiSortMeta).toEqual([{ field: 'a', order: 1 }])
    const second = toggleMultiSort(first, 'b', true)
    expect(second.multiSortMeta).toEqual([
      { field: 'a', order: 1 },
      { field: 'b', order: 1 }
    ])
    expect(second.sortField).toBe('b')
    const flipped = toggleMultiSort(second, 'a', true)
    expect(flipped.multiSortMeta?.[0].order).toBe(-1)
    const removed = toggleMultiSort(
      { sortField: 'a', sortOrder: -1, multiSortMeta: [{ field: 'a', order: -1 }] },
      'a',
      true
    )
    expect(removed.multiSortMeta).toBeNull()
  })

  it('toSortMetas 单列状态归一化为单元素 meta', () => {
    expect(toSortMetas({ sortField: 'a', sortOrder: 1, multiSortMeta: null })).toEqual([{ field: 'a', order: 1 }])
    expect(toSortMetas({ sortField: null, sortOrder: null, multiSortMeta: null })).toEqual([])
    expect(toSortMetas({ sortField: 'a', sortOrder: 0 as never, multiSortMeta: null })).toEqual([])
  })

  it('applySort 多列排序生效', () => {
    const rows = [
      { a: 1, b: 'x' },
      { a: 1, b: 'y' },
      { a: 2, b: 'x' }
    ]
    const sorted = applySort(
      rows,
      { sortField: 'b', sortOrder: -1, multiSortMeta: [{ field: 'a', order: 1 }, { field: 'b', order: -1 }] },
      { sortMode: 'multiple' }
    )
    expect(sorted.map(r => `${r.a}${r.b}`)).toEqual(['1y', '1x', '2x'])
    expect(applySort(rows, { sortField: null, sortOrder: null, multiSortMeta: null })).toEqual(rows)
  })

  it('resolveInitialSortState 按 sortMode 归位', () => {
    expect(
      resolveInitialSortState({ sortField: 'a', sortOrder: -1, sortMode: 'single' })
    ).toEqual({ sortField: 'a', sortOrder: -1, multiSortMeta: null })
    expect(
      resolveInitialSortState({ multiSortMeta: [{ field: 'a', order: 1 }], sortMode: 'multiple' })
    ).toEqual({ sortField: null, sortOrder: null, multiSortMeta: [{ field: 'a', order: 1 }] })
  })
})
