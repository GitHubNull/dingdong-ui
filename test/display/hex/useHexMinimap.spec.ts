import { describe, expect, it } from 'vitest'
import {
  calculateMinimapViewport,
  minimapContentHeight,
  sampledLineIndices,
  scrollTopFromMinimapPointer
} from '@/components/ui/display/hexUtils/useHexMinimap'

const metrics = { scrollTop: 400, clientHeight: 200, scrollHeight: 1000 }

describe('Hex minimap navigation', () => {
  it('maps the visible viewport to the track', () => {
    expect(calculateMinimapViewport(metrics, 200)).toEqual({ top: 80, height: 40 })
    expect(calculateMinimapViewport({ ...metrics, scrollTop: 0 }, 200).top).toBe(0)
    expect(calculateMinimapViewport({ ...metrics, scrollTop: 800 }, 200).top).toBe(160)
  })

  it('uses a minimum viewport height and fills a non-overflowing track', () => {
    expect(calculateMinimapViewport({ scrollTop: 0, clientHeight: 1, scrollHeight: 100000 }, 100).height).toBe(14)
    expect(calculateMinimapViewport({ scrollTop: 0, clientHeight: 100, scrollHeight: 100 }, 80))
      .toEqual({ top: 0, height: 80 })
  })

  it('maps pointer positions to clamped scroll positions', () => {
    expect(scrollTopFromMinimapPointer(0, 200, metrics)).toBe(0)
    expect(scrollTopFromMinimapPointer(100, 200, metrics)).toBe(400)
    expect(scrollTopFromMinimapPointer(200, 200, metrics)).toBe(800)
    expect(scrollTopFromMinimapPointer(-20, 200, metrics)).toBe(0)
    expect(scrollTopFromMinimapPointer(500, 200, metrics)).toBe(800)
  })

  it('samples every canvas pixel row across all lines, filling short and long content', () => {
    const dense = sampledLineIndices(1000, 100)
    expect(dense).toHaveLength(100)
    expect(dense[0]).toBe(0)
    expect(dense[dense.length - 1]).toBe(999)

    const sparse = sampledLineIndices(256, 600)
    expect(sparse).toHaveLength(600)
    expect(sparse[0]).toBe(0)
    expect(sparse[sparse.length - 1]).toBe(255)
    expect(sparse.every((value, index) => index === 0 || value >= sparse[index - 1])).toBe(true)

    const tiny = sampledLineIndices(10, 100)
    expect(tiny).toHaveLength(100)
    expect(tiny[0]).toBe(0)
    expect(tiny[tiny.length - 1]).toBe(9)
    expect(new Set(tiny).size).toBe(10)

    expect(sampledLineIndices(0, 100)).toEqual([])
    expect(sampledLineIndices(10, 0)).toEqual([])
    expect(sampledLineIndices(10, 1)).toEqual([0])
  })

  it('derives a compact content block for short documents and fills the track only for long ones', () => {
    expect(minimapContentHeight(6, 700)).toBe(24)
    expect(minimapContentHeight(100, 700)).toBe(100)
    expect(minimapContentHeight(2000, 700)).toBe(700)
    expect(minimapContentHeight(6, 16)).toBe(16)
    expect(minimapContentHeight(0, 0)).toBe(0)
  })

  it('keeps the viewport slider inside the content block instead of covering the whole track', () => {
    // 短报文不滚动：滑块恰好包住 24px 内容块（可见），不再等于整条 700px 轨道
    expect(calculateMinimapViewport({ scrollTop: 0, clientHeight: 700, scrollHeight: 700 }, 700, 14, 24))
      .toEqual({ top: 0, height: 24 })
    // 中等报文：内容块 100px，可见区占 1/5（20px），滚动一半时滑块位于块内中点
    expect(calculateMinimapViewport({ scrollTop: 800, clientHeight: 400, scrollHeight: 2000 }, 700, 14, 100))
      .toEqual({ top: 40, height: 20 })
  })

  it('seeks within the content block and clamps pointers outside it', () => {
    const medium = { scrollTop: 0, clientHeight: 400, scrollHeight: 2000 }
    expect(scrollTopFromMinimapPointer(50, 700, medium, 14, 100)).toBe(800)
    expect(scrollTopFromMinimapPointer(500, 700, medium, 14, 100)).toBe(1600)
    expect(scrollTopFromMinimapPointer(-20, 700, medium, 14, 100)).toBe(0)
    // 非溢出短报文拖动不改滚动位置
    expect(scrollTopFromMinimapPointer(20, 700, { scrollTop: 0, clientHeight: 700, scrollHeight: 700 }, 14, 24)).toBe(0)
  })
})
