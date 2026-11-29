// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  clampCenter,
  fitScale,
  fullRingPath,
  menuDiameter,
  polarPoint,
  ringRadii,
  sectorAngles,
  sectorIconPoint,
  sectorPath
} from '@/components/ui/feedback/radialMenuGeometry'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('radialMenuGeometry', () => {
  it('polarPoint 以正上方为 0 度、顺时针递增', () => {
    const top = polarPoint(100, 100, 0, 50)
    expect(top.x).toBeCloseTo(100)
    expect(top.y).toBeCloseTo(50)

    const right = polarPoint(100, 100, Math.PI / 2, 50)
    expect(right.x).toBeCloseTo(150)
    expect(right.y).toBeCloseTo(100)

    const bottom = polarPoint(100, 100, Math.PI, 50)
    expect(bottom.x).toBeCloseTo(100)
    expect(bottom.y).toBeCloseTo(150)

    const left = polarPoint(100, 100, Math.PI * 1.5, 50)
    expect(left.x).toBeCloseTo(50)
    expect(left.y).toBeCloseTo(100)
  })

  it('ringRadii 按环宽与间隙递进', () => {
    expect(ringRadii(1, 44, 56, 2)).toEqual({ inner: 44, outer: 100 })
    expect(ringRadii(2, 44, 56, 2)).toEqual({ inner: 102, outer: 158 })
    expect(ringRadii(5, 44, 56, 2)).toEqual({ inner: 276, outer: 332 })
  })

  it('menuDiameter 随环数增长', () => {
    expect(menuDiameter(1, 44, 56, 2)).toBe(204)
    expect(menuDiameter(5, 44, 56, 2)).toBe(668)
  })

  it('sectorAngles 均分整圆且首项居中于正上方', () => {
    const angles = sectorAngles(4)
    expect(angles).toHaveLength(4)
    expect(angles[0].center).toBeCloseTo(0)
    expect(angles[1].center).toBeCloseTo(Math.PI / 2)
    expect(angles[2].center).toBeCloseTo(Math.PI)
    expect(angles[3].center).toBeCloseTo(Math.PI * 1.5)
    expect(angles[0].start).toBeCloseTo(-Math.PI / 4)
    expect(angles[0].end).toBeCloseTo(Math.PI / 4)
    expect(sectorAngles(0)).toEqual([])
  })

  it('sectorPath 生成双弧环形扇区，180 度以内 largeArc 为 0', () => {
    const d = sectorPath(102, 102, 44, 100, -Math.PI / 4, Math.PI / 4)
    expect(d.startsWith('M ')).toBe(true)
    expect(d.endsWith(' Z')).toBe(true)
    expect(d.match(/A /g)).toHaveLength(2)
    expect(d).toContain('A 100 100 0 0 1')
    expect(d).toContain('A 44 44 0 0 0')
  })

  it('sectorPath 超过 180 度时 largeArc 为 1', () => {
    const d = sectorPath(102, 102, 44, 100, 0, Math.PI * 1.5)
    expect(d).toContain('A 100 100 0 1 1')
    expect(d).toContain('A 44 44 0 1 0')
  })

  it('二分之一扇区退化为 180 度弧时 largeArc 为 0', () => {
    const d = sectorPath(102, 102, 44, 100, -Math.PI / 2, Math.PI / 2)
    expect(d).toContain('A 100 100 0 0 1')
  })

  it('fullRingPath 用两段 180 度弧画出完整内外圆', () => {
    const d = fullRingPath(102, 102, 44, 100)
    expect(d.match(/M /g)).toHaveLength(2)
    expect(d.match(/A /g)).toHaveLength(4)
    expect(d).toContain('A 100 100 0 1 1')
    expect(d).toContain('A 44 44 0 1 0')
  })

  it('sectorIconPoint 位于扇区中线半径处', () => {
    const point = sectorIconPoint(102, 102, 44, 100, 0)
    expect(point.x).toBeCloseTo(102)
    expect(point.y).toBeCloseTo(30)
  })

  it('fitScale 在视口足够时不超过 1，不足时等比缩小', () => {
    expect(fitScale(668, 1024, 768)).toBe(1)
    expect(fitScale(668, 420, 420)).toBeCloseTo(404 / 668, 5)
    expect(fitScale(0, 400, 400)).toBe(0.1)
  })

  it('clampCenter 将中心收进安全区', () => {
    expect(clampCenter(10, 10, 204, 1, 1024, 768)).toEqual({ x: 110, y: 110 })
    expect(clampCenter(1000, 700, 204, 1, 1024, 768)).toEqual({ x: 914, y: 658 })
    expect(clampCenter(500, 400, 204, 1, 1024, 768)).toEqual({ x: 500, y: 400 })
  })

  it('clampCenter 在菜单大于视口时回退视口中点', () => {
    expect(clampCenter(10, 10, 668, 1, 400, 400)).toEqual({ x: 200, y: 200 })
  })
})