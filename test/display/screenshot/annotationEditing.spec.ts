// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import {
  applyStylePatchToShape, hitSelectionHandle, hitShapeAt, moveArrowEndpoint,
  resizeShapeWithHandle, selectionGeometry, shapeBounds, shapeToStyleOptions, translateShape
} from '@/components/ui/display/screenshot/annotationEditing'
import { elbowPoints } from '@/components/ui/display/screenshot/annotationGeometry'
import { DEFAULT_STYLE_OPTIONS, type ScreenshotShape } from '@/components/ui/display/screenshot/annotationTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const rect: ScreenshotShape = { id: 'r', type: 'rect', x: 10, y: 20, w: 100, h: 60, color: 'red', lineWidth: 2 }

describe('annotationEditing 选中几何', () => {
  it('selectionGeometry：矩形 8 个控制点、箭头 2 个端点、序号无缩放点', () => {
    const g = selectionGeometry(rect)
    expect(g.box).toEqual({ x: 10, y: 20, w: 100, h: 60 })
    expect(g.handles).toHaveLength(8)
    const byId = Object.fromEntries(g.handles.map((h) => [h.id, h.point]))
    expect(byId.nw).toEqual({ x: 10, y: 20 })
    expect(byId.se).toEqual({ x: 110, y: 80 })
    expect(byId.n).toEqual({ x: 60, y: 20 })
    expect(byId.w).toEqual({ x: 10, y: 50 })

    const arrow: ScreenshotShape = {
      id: 'a', type: 'arrow', points: [{ x: 20, y: 20 }, { x: 200, y: 120 }],
      direction: 'single', head: 'triangle', lineStyle: 'straight', color: 'red', lineWidth: 2
    }
    const ag = selectionGeometry(arrow)
    expect(ag.handles.map((h) => h.id)).toEqual(['start', 'end'])
    expect(ag.handles[0]).toMatchObject({ kind: 'vertex', point: { x: 20, y: 20 } })
    expect(ag.handles[1]).toMatchObject({ kind: 'vertex', point: { x: 200, y: 120 } })

    const counter: ScreenshotShape = { id: 'c', type: 'counter', x: 50, y: 60, value: 1, radius: 14, color: 'w', bgColor: 'b' }
    expect(selectionGeometry(counter).handles).toHaveLength(0)
    expect(shapeBounds(counter)).toEqual({ x: 36, y: 46, w: 28, h: 28 })
  })

  it('shapeBounds：文字对齐、放大镜可见框、箭头/画笔包围盒', () => {
    const text: ScreenshotShape = {
      id: 't', type: 'text', x: 100, y: 40, text: 'abc', fontSize: 20, color: 'red', bold: false, align: 'left', bgColor: ''
    }
    const tb = shapeBounds(text)
    expect(tb.x).toBe(100)
    expect(tb.y).toBe(40)
    expect(tb.w).toBeCloseTo(3 * 20 * 0.58)
    expect(tb.h).toBe(Math.round(20 * 1.3))

    const mag: ScreenshotShape = { id: 'm', type: 'magnifier', x: 5, y: 6, w: 40, h: 30, zoom: 3, color: 'red', lineWidth: 2 }
    expect(shapeBounds(mag)).toEqual({ x: 5, y: 6, w: 120, h: 90 })

    const brush: ScreenshotShape = { id: 'b', type: 'brush', points: [{ x: 30, y: 10 }, { x: 10, y: 50 }], color: 'red', lineWidth: 3 }
    expect(shapeBounds(brush)).toEqual({ x: 10, y: 10, w: 20, h: 40 })
  })

  it('hitSelectionHandle 命中控制点/端点，hitShapeAt 取最上层对象', () => {
    expect(hitSelectionHandle(rect, { x: 111, y: 81 })?.id).toBe('se')
    expect(hitSelectionHandle(rect, { x: 60, y: 50 })).toBeNull()
    const arrow: ScreenshotShape = {
      id: 'a', type: 'arrow', points: [{ x: 20, y: 20 }, { x: 200, y: 120 }],
      direction: 'single', head: 'triangle', lineStyle: 'straight', color: 'red', lineWidth: 2
    }
    expect(hitSelectionHandle(arrow, { x: 203, y: 121 })).toMatchObject({ kind: 'vertex', id: 'end' })

    const top: ScreenshotShape = { ...rect, id: 'r2' }
    expect(hitShapeAt([rect, top], { x: 50, y: 50 })?.id).toBe('r2')
    expect(hitShapeAt([rect, top], { x: 300, y: 300 })).toBeNull()
  })
})

describe('annotationEditing 变换操作', () => {
  it('translateShape 平移坐标与折线点', () => {
    expect(translateShape(rect, 5, -3)).toMatchObject({ x: 15, y: 17, w: 100, h: 60 })
    const tri: ScreenshotShape = {
      id: 'a', type: 'arrow', points: [{ x: 1, y: 2 }, { x: 3, y: 4 }],
      direction: 'single', head: 'triangle', lineStyle: 'straight', color: 'red', lineWidth: 2
    }
    expect(translateShape(tri, 10, 20)).toMatchObject({ points: [{ x: 11, y: 22 }, { x: 13, y: 24 }] })
  })

  it('resizeShapeWithHandle：矩形/放大镜回推源宽高/画笔缩放点/文字缩放字号', () => {
    const resized = resizeShapeWithHandle(rect, 'se', { x: 10, y: 20, w: 100, h: 60 }, { x: 160, y: 120 })
    expect(resized).toMatchObject({ x: 10, y: 20, w: 150, h: 100 })

    const mag: ScreenshotShape = { id: 'm', type: 'magnifier', x: 0, y: 0, w: 40, h: 30, zoom: 2, color: 'red', lineWidth: 2 }
    const magResized = resizeShapeWithHandle(mag, 'se', shapeBounds(mag), { x: 160, y: 100 })
    expect(magResized).toMatchObject({ x: 0, y: 0, w: 80, h: 50 })

    const brush: ScreenshotShape = { id: 'b', type: 'brush', points: [{ x: 0, y: 0 }, { x: 10, y: 20 }], color: 'red', lineWidth: 3 }
    const brushResized = resizeShapeWithHandle(brush, 'se', shapeBounds(brush), { x: 20, y: 40 })
    expect(brushResized).toMatchObject({ points: [{ x: 0, y: 0 }, { x: 20, y: 40 }] })

    const text: ScreenshotShape = {
      id: 't', type: 'text', x: 100, y: 40, text: 'hello', fontSize: 20, color: 'red', bold: false, align: 'left', bgColor: ''
    }
    const tb = shapeBounds(text)
    const textResized = resizeShapeWithHandle(text, 'se', tb, { x: tb.x + tb.w, y: tb.y + tb.h * 1.5 })
    expect(textResized.type).toBe('text')
    if (textResized.type === 'text') {
      expect(textResized.fontSize).toBe(30)
      expect(shapeBounds(textResized).x).toBeCloseTo(tb.x)
      expect(shapeBounds(textResized).y).toBeCloseTo(tb.y)
    }
  })

  it('moveArrowEndpoint：折线拖端点按新端点重生正交两折，直线仅移动端点', () => {
    const poly: ScreenshotShape = {
      id: 'p', type: 'arrow', points: elbowPoints({ x: 20, y: 20 }, { x: 200, y: 120 }),
      direction: 'single', head: 'triangle', lineStyle: 'polyline', color: 'red', lineWidth: 2
    }
    const moved = moveArrowEndpoint(poly, 'end', { x: 260, y: 160 })
    expect(moved.points).toEqual(elbowPoints({ x: 20, y: 20 }, { x: 260, y: 160 }))
    expect(moved.points).toHaveLength(4)

    const straight: ScreenshotShape = {
      id: 's', type: 'arrow', points: [{ x: 10, y: 10 }, { x: 90, y: 90 }],
      direction: 'single', head: 'triangle', lineStyle: 'straight', color: 'red', lineWidth: 2
    }
    expect(moveArrowEndpoint(straight, 'start', { x: 0, y: 5 }).points).toEqual([{ x: 0, y: 5 }, { x: 90, y: 90 }])
  })
})

describe('annotationEditing 属性栏映射', () => {
  it('highlighter 变换与属性映射：包围盒/平移/缩放点，荧光色与粗细独立映射', () => {
    const hl: ScreenshotShape = {
      id: 'hl', type: 'highlighter', points: [{ x: 10, y: 20 }, { x: 110, y: 80 }], color: 'yellow', lineWidth: 18
    }
    expect(shapeBounds(hl)).toEqual({ x: 10, y: 20, w: 100, h: 60 })
    expect(translateShape(hl, 5, -5)).toMatchObject({ points: [{ x: 15, y: 15 }, { x: 115, y: 75 }] })
    const resized = resizeShapeWithHandle(hl, 'se', { x: 10, y: 20, w: 100, h: 60 }, { x: 210, y: 140 })
    expect(resized).toMatchObject({ points: [{ x: 10, y: 20 }, { x: 210, y: 140 }] })
    expect(selectionGeometry(hl).handles).toHaveLength(8)

    const style = shapeToStyleOptions(hl, DEFAULT_STYLE_OPTIONS)
    expect(style).toMatchObject({ highlighterColor: 'yellow', highlighterWidth: 18 })
    expect(applyStylePatchToShape(hl, { highlighterColor: 'green', highlighterWidth: 99 })).toMatchObject({
      color: 'green', lineWidth: 48
    })
    expect(applyStylePatchToShape(hl, { highlighterWidth: 1 })).toMatchObject({ lineWidth: 4 })
    expect(hl).toMatchObject({ color: 'yellow', lineWidth: 18 })
  })

  it('arrowStartHead 映射与 patch：显式起点端头可独立选择，未设置时保持 undefined', () => {
    const withStart: ScreenshotShape = {
      id: 'a', type: 'arrow', points: [{ x: 0, y: 0 }, { x: 100, y: 50 }],
      direction: 'both', head: 'triangle', startHead: 'circle', lineStyle: 'straight', color: 'red', lineWidth: 2
    }
    const style = shapeToStyleOptions(withStart, DEFAULT_STYLE_OPTIONS)
    expect(style).toMatchObject({ arrowDirection: 'both', arrowHead: 'triangle', arrowStartHead: 'circle' })

    const patched = applyStylePatchToShape(withStart, { arrowStartHead: 'square' })
    expect(patched.type).toBe('arrow')
    if (patched.type === 'arrow') {
      expect(patched.startHead).toBe('square')
      expect(patched.head).toBe('triangle')
    }
    expect(withStart.type === 'arrow' && withStart.startHead).toBe('circle')

    const legacy: ScreenshotShape = {
      id: 'l', type: 'arrow', points: [{ x: 0, y: 0 }, { x: 100, y: 50 }],
      direction: 'both', head: 'circle', lineStyle: 'straight', color: 'red', lineWidth: 2
    }
    expect(shapeToStyleOptions(legacy, DEFAULT_STYLE_OPTIONS).arrowStartHead).toBeUndefined()
    expect(applyStylePatchToShape(legacy, { arrowHead: 'square' })).toMatchObject({ head: 'square' })
  })

  it('shapeToStyleOptions 将各类型对象属性映射为选项栏视图', () => {
    const arrow: ScreenshotShape = {
      id: 'a', type: 'arrow', points: [{ x: 0, y: 0 }, { x: 10, y: 10 }],
      direction: 'both', head: 'circle', lineStyle: 'curve', color: 'blue', lineWidth: 5
    }
    expect(shapeToStyleOptions(arrow, DEFAULT_STYLE_OPTIONS)).toMatchObject({
      color: 'blue', lineWidth: 5, arrowDirection: 'both', arrowHead: 'circle', lineStyle: 'curve'
    })
    const brush: ScreenshotShape = { id: 'b', type: 'brush', points: [{ x: 0, y: 0 }], color: 'green', lineWidth: 14 }
    expect(shapeToStyleOptions(brush, DEFAULT_STYLE_OPTIONS)).toMatchObject({ color: 'green', brushWidth: 14 })
    const counter: ScreenshotShape = { id: 'c', type: 'counter', x: 0, y: 0, value: 1, radius: 14, color: 'yellowText', bgColor: 'yellowBg' }
    expect(shapeToStyleOptions(counter, DEFAULT_STYLE_OPTIONS)).toMatchObject({ counterColor: 'yellowText', counterBgColor: 'yellowBg' })
    const text: ScreenshotShape = {
      id: 't', type: 'text', x: 0, y: 0, text: 'a', fontSize: 26, color: 'blue', bold: true, align: 'center', bgColor: ''
    }
    expect(shapeToStyleOptions(text, DEFAULT_STYLE_OPTIONS)).toMatchObject({
      color: 'blue', fontSize: 26, bold: true, align: 'center', bgColor: ''
    })
    const mag: ScreenshotShape = { id: 'm', type: 'magnifier', x: 0, y: 0, w: 10, h: 10, zoom: 4, color: 'red', lineWidth: 3 }
    expect(shapeToStyleOptions(mag, DEFAULT_STYLE_OPTIONS)).toMatchObject({ color: 'red', lineWidth: 3, zoom: 4 })
  })

  it('applyStylePatchToShape 只改对应字段且不修改原对象；箭头线型切换自动换算顶点', () => {
    const straight: ScreenshotShape = {
      id: 'a', type: 'arrow', points: [{ x: 20, y: 20 }, { x: 220, y: 120 }],
      direction: 'single', head: 'triangle', lineStyle: 'straight', color: 'red', lineWidth: 2
    }
    const toPoly = applyStylePatchToShape(straight, { lineStyle: 'polyline', arrowHead: 'square', lineWidth: 99 })
    expect(straight).toMatchObject({ lineStyle: 'straight', head: 'triangle', lineWidth: 2 })
    expect(toPoly).toMatchObject({ lineStyle: 'polyline', head: 'square', lineWidth: 20 })
    if (toPoly.type === 'arrow') expect(toPoly.points).toEqual(elbowPoints({ x: 20, y: 20 }, { x: 220, y: 120 }))
    const backToCurve = applyStylePatchToShape(toPoly, { lineStyle: 'curve' })
    if (backToCurve.type === 'arrow') {
      expect(backToCurve.points).toEqual([{ x: 20, y: 20 }, { x: 220, y: 120 }])
    }

    const counter: ScreenshotShape = { id: 'c', type: 'counter', x: 0, y: 0, value: 1, radius: 14, color: 'oldT', bgColor: 'oldB' }
    expect(applyStylePatchToShape(counter, { counterBgColor: 'newB', counterColor: 'newT' })).toMatchObject({ bgColor: 'newB', color: 'newT' })
    expect(applyStylePatchToShape(counter, { color: 'ignored' })).toMatchObject({ color: 'oldT', bgColor: 'oldB' })

    const brush: ScreenshotShape = { id: 'b', type: 'brush', points: [{ x: 0, y: 0 }], color: 'red', lineWidth: 3 }
    expect(applyStylePatchToShape(brush, { brushWidth: 99, color: 'blue' })).toMatchObject({ lineWidth: 40, color: 'blue' })

    const mosaic: ScreenshotShape = { id: 'ms', type: 'mosaic', x: 0, y: 0, w: 10, h: 10, blockSize: 12 }
    expect(applyStylePatchToShape(mosaic, { blockSize: 120 })).toMatchObject({ blockSize: 80 })

    const text: ScreenshotShape = {
      id: 't', type: 'text', x: 0, y: 0, text: 'a', fontSize: 18, color: 'red', bold: false, align: 'left', bgColor: ''
    }
    expect(applyStylePatchToShape(text, { fontSize: 28, bold: true, align: 'right', bgColor: 'yellow' })).toMatchObject({
      fontSize: 28, bold: true, align: 'right', bgColor: 'yellow'
    })
    const blackout: ScreenshotShape = { id: 'k', type: 'blackout', x: 0, y: 0, w: 10, h: 10 }
    expect(applyStylePatchToShape(blackout, { color: 'blue' })).toBe(blackout)
  })
})
