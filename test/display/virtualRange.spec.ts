// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { alignRangeToStep, computeVirtualRange, defaultNumToleratedItems } from '@/components/ui/display/virtualRange'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('virtualRange', () => {
  it('顶部时 first 为 0，尾部 padding 正确', () => {
    const range = computeVirtualRange({ scrollOffset: 0, viewportSize: 200, itemSize: 50, numItems: 100 })
    expect(range.first).toBe(0)
    expect(range.last).toBe(6)
    expect(range.start).toBe(0)
    expect(range.end).toBe(7)
    expect(range.paddingStart).toBe(0)
    expect(range.paddingEnd).toBe((100 - 7) * 50)
    expect(range.totalSize).toBe(5000)
  })

  it('滚动中段按容差扩展窗口', () => {
    const range = computeVirtualRange({ scrollOffset: 500, viewportSize: 200, itemSize: 50, numItems: 100 })
    expect(range.first).toBe(8)
    expect(range.last).toBe(16)
    expect(range.paddingStart).toBe(400)
  })

  it('numToleratedItems 显式传入时覆盖默认容差', () => {
    const range = computeVirtualRange({ scrollOffset: 500, viewportSize: 200, itemSize: 50, numItems: 100, numToleratedItems: 0 })
    expect(range.first).toBe(10)
    expect(range.last).toBe(14)
  })

  it('空数据与非法 itemSize 返回空区间', () => {
    expect(computeVirtualRange({ scrollOffset: 0, viewportSize: 200, itemSize: 50, numItems: 0 })).toEqual({
      first: 0,
      last: -1,
      start: 0,
      end: 0,
      paddingStart: 0,
      paddingEnd: 0,
      totalSize: 0
    })
    expect(computeVirtualRange({ scrollOffset: 0, viewportSize: 200, itemSize: 0, numItems: 10 }).last).toBe(-1)
  })

  it('last 不超过 numItems-1', () => {
    const range = computeVirtualRange({ scrollOffset: 4950, viewportSize: 200, itemSize: 50, numItems: 100 })
    expect(range.last).toBe(99)
    expect(range.paddingEnd).toBe(0)
  })

  it('alignRangeToStep 按 step 对齐加载区间', () => {
    const range = computeVirtualRange({ scrollOffset: 150, viewportSize: 200, itemSize: 50, numItems: 100, numToleratedItems: 0 })
    const aligned = alignRangeToStep(range, 10, 100)
    expect(aligned.first % 10).toBe(0)
    expect((aligned.last + 1) % 10).toBe(0)
    expect(alignRangeToStep(range, 0, 100)).toEqual({ first: range.first, last: range.last })
  })

  it('defaultNumToleratedItems 为可见数一半向上取整', () => {
    expect(defaultNumToleratedItems(200, 50)).toBe(2)
    expect(defaultNumToleratedItems(200, 0)).toBe(0)
  })
})
