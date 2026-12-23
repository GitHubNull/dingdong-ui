import { distance, elbowPoints, hitTestShape, textShapeBounds } from './annotationGeometry'
import type {
  ScreenshotPoint, ScreenshotShape, ScreenshotStyleOptions
} from './annotationTypes'
import type { NormalizedRect } from './annotationGeometry'

export type BoxHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
export const BOX_HANDLES: BoxHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

export interface SelectionHandle {
  kind: 'box' | 'vertex'
  id: string
  point: ScreenshotPoint
}

export interface SelectionGeometry {
  box: NormalizedRect
  handles: SelectionHandle[]
}

export function shapeBounds(shape: ScreenshotShape): NormalizedRect {
  switch (shape.type) {
    case 'rect':
    case 'ellipse':
    case 'mosaic':
    case 'blackout':
      return { x: shape.x, y: shape.y, w: shape.w, h: shape.h }
    case 'magnifier':
      return { x: shape.x, y: shape.y, w: shape.w * (shape.zoom || 2), h: shape.h * (shape.zoom || 2) }
    case 'text': {
      const b = textShapeBounds(shape)
      return { x: b.x, y: b.y, w: b.w, h: b.h }
    }
    case 'counter':
      return { x: shape.x - shape.radius, y: shape.y - shape.radius, w: shape.radius * 2, h: shape.radius * 2 }
    case 'arrow':
    case 'brush':
    case 'highlighter': {
      const pts = shape.points
      if (!pts.length) return { x: 0, y: 0, w: 0, h: 0 }
      let minX = pts[0].x, maxX = pts[0].x, minY = pts[0].y, maxY = pts[0].y
      for (const p of pts) {
        if (p.x < minX) minX = p.x
        if (p.x > maxX) maxX = p.x
        if (p.y < minY) minY = p.y
        if (p.y > maxY) maxY = p.y
      }
      return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
    }
  }
}

function boxHandlePoint(box: NormalizedRect, handle: BoxHandle): ScreenshotPoint {
  const left = box.x, right = box.x + box.w, top = box.y, bottom = box.y + box.h
  const x = handle.includes('w') ? left : handle.includes('e') ? right : left + box.w / 2
  const y = handle.includes('n') ? top : handle.includes('s') ? bottom : top + box.h / 2
  return { x, y }
}

export function selectionGeometry(shape: ScreenshotShape): SelectionGeometry {
  const box = shapeBounds(shape)
  if (shape.type === 'arrow') {
    const first = shape.points[0]
    const last = shape.points[shape.points.length - 1]
    const handles: SelectionHandle[] = []
    if (first) handles.push({ kind: 'vertex', id: 'start', point: { x: first.x, y: first.y } })
    if (last) handles.push({ kind: 'vertex', id: 'end', point: { x: last.x, y: last.y } })
    return { box, handles }
  }
  if (shape.type === 'counter') return { box, handles: [] }
  return {
    box,
    handles: BOX_HANDLES.map((h) => ({ kind: 'box' as const, id: h, point: boxHandlePoint(box, h) }))
  }
}

export function hitSelectionHandle(shape: ScreenshotShape, p: ScreenshotPoint, tolerance = 10): SelectionHandle | null {
  for (const h of selectionGeometry(shape).handles) {
    if (distance(h.point, p) <= tolerance) return h
  }
  return null
}

export function hitShapeAt(shapes: ScreenshotShape[], p: ScreenshotPoint): ScreenshotShape | null {
  for (let i = shapes.length - 1; i >= 0; i--) {
    if (hitTestShape(shapes[i], p)) return shapes[i]
  }
  return null
}

export function translateShape(shape: ScreenshotShape, dx: number, dy: number): ScreenshotShape {
  if (shape.type === 'arrow' || shape.type === 'brush' || shape.type === 'highlighter') {
    return { ...shape, points: shape.points.map((pt) => ({ x: pt.x + dx, y: pt.y + dy })) }
  }
  return { ...shape, x: shape.x + dx, y: shape.y + dy }
}

function resizeBox(box: NormalizedRect, handle: BoxHandle, p: ScreenshotPoint): NormalizedRect {
  let left = box.x, top = box.y
  let right = box.x + box.w, bottom = box.y + box.h
  if (handle.includes('w')) left = Math.min(p.x, right - 2)
  if (handle.includes('e')) right = Math.max(p.x, left + 2)
  if (handle.includes('n')) top = Math.min(p.y, bottom - 2)
  if (handle.includes('s')) bottom = Math.max(p.y, top + 2)
  return { x: left, y: top, w: right - left, h: bottom - top }
}

function clampNumber(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(v)))
}

/** 按控制点缩放形状：几何框直接改尺寸，放大镜按可见倍率框回推源区域，画笔缩放采样点，文字按主变轴缩放字号 */
export function resizeShapeWithHandle(
  shape: ScreenshotShape,
  handle: BoxHandle,
  origBox: NormalizedRect,
  p: ScreenshotPoint
): ScreenshotShape {
  const next = resizeBox(origBox, handle, p)
  switch (shape.type) {
    case 'rect':
    case 'ellipse':
    case 'mosaic':
    case 'blackout':
      return { ...shape, x: next.x, y: next.y, w: next.w, h: next.h }
    case 'magnifier': {
      const zoom = shape.zoom || 2
      return { ...shape, x: next.x, y: next.y, w: Math.max(2, next.w / zoom), h: Math.max(2, next.h / zoom) }
    }
    case 'brush':
    case 'highlighter': {
      const sx = origBox.w > 1e-6 ? next.w / origBox.w : 1
      const sy = origBox.h > 1e-6 ? next.h / origBox.h : 1
      return {
        ...shape,
        points: shape.points.map((pt) => ({
          x: next.x + (pt.x - origBox.x) * sx,
          y: next.y + (pt.y - origBox.y) * sy
        }))
      }
    }
    case 'text': {
      const sx = origBox.w > 1e-6 ? next.w / origBox.w : 1
      const sy = origBox.h > 1e-6 ? next.h / origBox.h : 1
      const ratio = Math.abs(sx - 1) > Math.abs(sy - 1) ? sx : sy
      const fontSize = clampNumber(shape.fontSize * ratio, 8, 120)
      const probe = textShapeBounds({ ...shape, fontSize, x: 0, y: 0 })
      return { ...shape, x: next.x - probe.x, y: next.y, fontSize }
    }
    default:
      return shape
  }
}

export function moveArrowEndpoint(
  shape: Extract<ScreenshotShape, { type: 'arrow' }>,
  which: 'start' | 'end',
  p: ScreenshotPoint
): Extract<ScreenshotShape, { type: 'arrow' }> {
  const first = which === 'start' ? p : shape.points[0]
  const last = which === 'end' ? p : shape.points[shape.points.length - 1]
  if (!first || !last) return shape
  const points = shape.lineStyle === 'polyline' ? elbowPoints(first, last) : [first, last]
  return { ...shape, points }
}

export function shapeToStyleOptions(shape: ScreenshotShape, base: ScreenshotStyleOptions): ScreenshotStyleOptions {
  const next = { ...base }
  switch (shape.type) {
    case 'rect':
    case 'ellipse':
    case 'magnifier':
      next.color = shape.color
      next.lineWidth = shape.lineWidth
      if (shape.type === 'magnifier') next.zoom = shape.zoom
      break
    case 'arrow':
      next.color = shape.color
      next.lineWidth = shape.lineWidth
      next.arrowDirection = shape.direction
      next.arrowHead = shape.head
      next.arrowStartHead = shape.startHead
      next.lineStyle = shape.lineStyle
      break
    case 'brush':
      next.color = shape.color
      next.brushWidth = shape.lineWidth
      break
    case 'highlighter':
      next.highlighterColor = shape.color
      next.highlighterWidth = shape.lineWidth
      break
    case 'mosaic':
      next.blockSize = shape.blockSize
      break
    case 'text':
      next.color = shape.color
      next.fontSize = shape.fontSize
      next.bold = shape.bold
      next.align = shape.align
      next.bgColor = shape.bgColor
      break
    case 'counter':
      next.counterColor = shape.color
      next.counterBgColor = shape.bgColor
      break
    case 'blackout':
      break
  }
  return next
}

/** 将选项栏的一次 patch 映射为选中对象的新属性（不需要的字段自动忽略，未变化时返回原对象） */
export function applyStylePatchToShape(shape: ScreenshotShape, part: Partial<ScreenshotStyleOptions>): ScreenshotShape {
  switch (shape.type) {
    case 'rect':
    case 'ellipse': {
      const next = { ...shape }
      if (part.color !== undefined) next.color = part.color
      if (part.lineWidth !== undefined) next.lineWidth = clampNumber(part.lineWidth, 1, 20)
      return next
    }
    case 'magnifier': {
      const next = { ...shape }
      if (part.color !== undefined) next.color = part.color
      if (part.lineWidth !== undefined) next.lineWidth = clampNumber(part.lineWidth, 1, 20)
      if (part.zoom !== undefined) next.zoom = part.zoom
      return next
    }
    case 'arrow': {
      const next = { ...shape }
      if (part.color !== undefined) next.color = part.color
      if (part.lineWidth !== undefined) next.lineWidth = clampNumber(part.lineWidth, 1, 20)
      if (part.arrowDirection !== undefined) next.direction = part.arrowDirection
      if (part.arrowHead !== undefined) next.head = part.arrowHead
      if (part.arrowStartHead !== undefined) next.startHead = part.arrowStartHead
      if (part.lineStyle !== undefined) next.lineStyle = part.lineStyle
      const first = shape.points[0]
      const last = shape.points[shape.points.length - 1]
      if (first && last) {
        if (next.lineStyle === 'polyline' && shape.lineStyle !== 'polyline') {
          next.points = elbowPoints(first, last)
        } else if (next.lineStyle !== 'polyline' && shape.lineStyle === 'polyline') {
          next.points = [first, last]
        }
      }
      return next
    }
    case 'brush': {
      const next = { ...shape }
      if (part.color !== undefined) next.color = part.color
      if (part.brushWidth !== undefined) next.lineWidth = clampNumber(part.brushWidth, 1, 40)
      return next
    }
    case 'highlighter': {
      const next = { ...shape }
      if (part.highlighterColor !== undefined) next.color = part.highlighterColor
      if (part.highlighterWidth !== undefined) next.lineWidth = clampNumber(part.highlighterWidth, 4, 48)
      return next
    }
    case 'mosaic': {
      const next = { ...shape }
      if (part.blockSize !== undefined) next.blockSize = clampNumber(part.blockSize, 2, 80)
      return next
    }
    case 'text': {
      const next = { ...shape }
      if (part.color !== undefined) next.color = part.color
      if (part.fontSize !== undefined) next.fontSize = Math.max(8, Math.min(120, part.fontSize))
      if (part.bold !== undefined) next.bold = part.bold
      if (part.align !== undefined) next.align = part.align
      if (part.bgColor !== undefined) next.bgColor = part.bgColor
      return next
    }
    case 'counter': {
      const next = { ...shape }
      if (part.counterBgColor !== undefined) next.bgColor = part.counterBgColor
      if (part.counterColor !== undefined) next.color = part.counterColor
      return next
    }
    case 'blackout':
      return shape
  }
}
