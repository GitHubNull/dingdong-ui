// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import {
  arrowEnds, arrowHeadGeometry, buildDragShape, curveControlPoint, curvePointAt, elbowPoints,
  hitTestShape, nextCounterValue, normalizeRect, toHexColor
} from '@/components/ui/display/screenshot/annotationGeometry'
import { DEFAULT_STYLE_OPTIONS, type ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('annotationGeometry 基础计算', () => {
  it('normalizeRect 支持反向拖拽与双参数形式', () => {
    expect(normalizeRect({ x: 100, y: 80 }, { x: 20, y: 30 })).toEqual({ x: 20, y: 30, w: 80, h: 50 })
    expect(normalizeRect(50, 60, 10, 20)).toEqual({ x: 10, y: 20, w: 40, h: 40 })
  })

  it('curveControlPoint 沿法线偏移 22% 弦长，曲线采样点首尾闭合', () => {
    const s = { x: 0, y: 0 }
    const e = { x: 100, y: 0 }
    const ctrl = curveControlPoint(s, e)
    expect(ctrl.x).toBeCloseTo(50)
    expect(ctrl.y).toBeCloseTo(22)
    expect(curvePointAt(s, ctrl, e, 0)).toEqual(s)
    expect(curvePointAt(s, ctrl, e, 1)).toEqual(e)
    const mid = curvePointAt(s, ctrl, e, 0.5)
    expect(mid.y).toBeCloseTo(11)
  })

  it('elbowPoints 正交两折：横拖 H-V-H 竖段取中点，竖拖 V-H-V 横段取中点', () => {
    expect(elbowPoints({ x: 10, y: 10 }, { x: 210, y: 109 })).toEqual([
      { x: 10, y: 10 }, { x: 110, y: 10 }, { x: 110, y: 109 }, { x: 210, y: 109 }
    ])
    expect(elbowPoints({ x: 20, y: 30 }, { x: 60, y: 230 })).toEqual([
      { x: 20, y: 30 }, { x: 20, y: 130 }, { x: 60, y: 130 }, { x: 60, y: 230 }
    ])
    // 反向拖拽同样取两端中点
    expect(elbowPoints({ x: 240, y: 200 }, { x: 40, y: 80 })).toEqual([
      { x: 240, y: 200 }, { x: 140, y: 200 }, { x: 140, y: 80 }, { x: 40, y: 80 }
    ])
  })

  it('arrowHeadGeometry 三种端头返回对应几何与合理尺寸', () => {
    const tri = arrowHeadGeometry({ x: 0, y: 0 }, { x: 50, y: 0 }, 'triangle', 2)
    expect(tri.kind).toBe('polygon')
    if (tri.kind === 'polygon') {
      expect(tri.points[0]).toEqual({ x: 50, y: 0 })
      expect(tri.points).toHaveLength(3)
      expect(tri.points[1].x).toBeLessThan(50)
    }
    const circle = arrowHeadGeometry({ x: 0, y: 0 }, { x: 10, y: 10 }, 'circle', 3)
    expect(circle.kind).toBe('circle')
    if (circle.kind === 'circle') expect(circle.cx).toBe(10)

    const square = arrowHeadGeometry({ x: 0, y: 0 }, { x: 20, y: 20 }, 'square', 2)
    expect(square.kind).toBe('square')
    if (square.kind === 'square') {
      expect(square.x + square.size / 2).toBeCloseTo(20)
      expect(square.size).toBeGreaterThan(5)
    }
  })

  it('arrowEnds 按 direction 返回 0/1/2 个头部且起点头朝外', () => {
    const pts = [{ x: 0, y: 0 }, { x: 50, y: 0 }]
    expect(arrowEnds(pts, 'straight', 'none')).toHaveLength(0)
    const single = arrowEnds(pts, 'straight', 'single')
    expect(single).toHaveLength(1)
    expect(single[0].which).toBe('end')
    expect(single[0].tip.x).toBe(50)
    expect(single[0].prev.x).toBe(0)
    const both = arrowEnds(pts, 'straight', 'both')
    expect(both).toHaveLength(2)
    expect(both[0].which).toBe('start')
    expect(both[0].tip.x).toBe(0)
    expect(both[0].prev.x).toBe(50)
    expect(both[1].which).toBe('end')
    expect(both[1].tip.x).toBe(50)
  })

  it('nextCounterValue 从 1 自增取最大值 + 1', () => {
    expect(nextCounterValue([])).toBe(1)
    const shapes: ScreenshotShape[] = [
      { id: 'c1', type: 'counter', x: 1, y: 1, value: 3, radius: 14, color: 'w', bgColor: 'b' },
      { id: 'c2', type: 'counter', x: 1, y: 1, value: 7, radius: 14, color: 'w', bgColor: 'b' }
    ]
    expect(nextCounterValue(shapes)).toBe(8)
  })

  it('toHexColor 解析 CSS 变量颜色', () => {
    expect(toHexColor('rgb(var(--c-blue-500, 59 130 246))')).toBe('#3b82f6')
    expect(toHexColor('#abc')).toBe('#aabbcc')
    expect(toHexColor('rgb(10, 20, 30)')).toBe('#0a141e')
  })
})

describe('hitTestShape 全类型几何命中', () => {
  it('rect / mosaic / blackout 内外命中', () => {
    const r: ScreenshotShape = { id: 'r', type: 'rect', x: 10, y: 10, w: 100, h: 60, color: 'red', lineWidth: 2 }
    expect(hitTestShape(r, { x: 50, y: 40 })).toBe(true)
    expect(hitTestShape(r, { x: 10, y: 10 })).toBe(true)
    expect(hitTestShape(r, { x: 200, y: 40 })).toBe(false)
    expect(hitTestShape({ ...r, type: 'mosaic', blockSize: 12 }, { x: 20, y: 20 })).toBe(true)
    expect(hitTestShape({ id: 'b', type: 'blackout', x: 0, y: 0, w: 10, h: 10 }, { x: 30, y: 30 })).toBe(false)
  })

  it('ellipse 方程距离命中与椭圆外负例', () => {
    const e: ScreenshotShape = { id: 'e', type: 'ellipse', x: 0, y: 0, w: 200, h: 100, color: 'red', lineWidth: 2 }
    expect(hitTestShape(e, { x: 100, y: 50 })).toBe(true)
    expect(hitTestShape(e, { x: 180, y: 50 })).toBe(true)
    // 外接矩形四角在椭圆外（但靠近角落 2px 容差以内也算附近，取远点）
    expect(hitTestShape(e, { x: 5, y: 5, }, 0)).toBe(false)
    expect(hitTestShape(e, { x: 195, y: 95 }, 0)).toBe(false)
  })

  it('arrow straight / curve / polyline 各线段距离命中', () => {
    const base = { id: 'a', type: 'arrow' as const, color: 'red', lineWidth: 2, head: 'triangle' as const, direction: 'single' as const }
    const straight: ScreenshotShape = { ...base, lineStyle: 'straight', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }] }
    expect(hitTestShape(straight, { x: 50, y: 3 })).toBe(true)
    expect(hitTestShape(straight, { x: 50, y: 30 })).toBe(false)

    const poly: ScreenshotShape = {
      ...base, lineStyle: 'polyline',
      points: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }]
    }
    expect(hitTestShape(poly, { x: 97, y: 60 })).toBe(true)
    expect(hitTestShape(poly, { x: 20, y: 80 })).toBe(false)

    const curve: ScreenshotShape = { ...base, lineStyle: 'curve', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }] }
    const ctrl = curveControlPoint({ x: 0, y: 0 }, { x: 100, y: 0 })
    const top = curvePointAt({ x: 0, y: 0 }, ctrl, { x: 100, y: 0 }, 0.5)
    expect(hitTestShape(curve, top)).toBe(true)
    expect(hitTestShape(curve, { x: top.x, y: top.y + 40 })).toBe(false)
  })

  it('brush 点距命中与容差外负例', () => {
    const b: ScreenshotShape = { id: 'b', type: 'brush', points: [{ x: 10, y: 10 }, { x: 50, y: 10 }], color: 'red', lineWidth: 4 }
    expect(hitTestShape(b, { x: 30, y: 16 })).toBe(true)
    expect(hitTestShape(b, { x: 30, y: 40 })).toBe(false)
  })

  it('text 对齐包围盒命中', () => {
    const t: ScreenshotShape = {
      id: 't', type: 'text', x: 100, y: 20, text: 'hello', fontSize: 20,
      color: 'black', bold: false, align: 'right', bgColor: ''
    }
    expect(hitTestShape(t, { x: 80, y: 30 })).toBe(true)
    expect(hitTestShape(t, { x: 130, y: 30 })).toBe(false)
    const centered = { ...t, align: 'center' as const }
    expect(hitTestShape(centered, { x: 100, y: 30 })).toBe(true)
  })

  it('counter 圆、放大镜原位放大区域命中', () => {
    const c: ScreenshotShape = { id: 'c', type: 'counter', x: 50, y: 50, value: 1, radius: 14, color: 'w', bgColor: 'b' }
    expect(hitTestShape(c, { x: 60, y: 50 })).toBe(true)
    expect(hitTestShape(c, { x: 80, y: 50 })).toBe(false)

    const m: ScreenshotShape = { id: 'm', type: 'magnifier', x: 10, y: 10, w: 30, h: 20, zoom: 2, color: 'r', lineWidth: 2 }
    expect(hitTestShape(m, { x: 65, y: 45 })).toBe(true) // 放大后 60x40
    expect(hitTestShape(m, { x: 75, y: 45 }, 0)).toBe(false)
  })

  it('buildDragShape 生成归一化矩形类图形', () => {
    const r = buildDragShape('rect', { x: 50, y: 60 }, { x: 10, y: 20 }, DEFAULT_STYLE_OPTIONS, 'id-1')
    expect(r).toMatchObject({ id: 'id-1', type: 'rect', x: 10, y: 20, w: 40, h: 40 })
    const mag = buildDragShape('magnifier', { x: 0, y: 0 }, { x: 50, y: 30 }, { ...DEFAULT_STYLE_OPTIONS, zoom: 3 })
    expect(mag).toMatchObject({ type: 'magnifier', zoom: 3, w: 50, h: 30 })
  })
})
