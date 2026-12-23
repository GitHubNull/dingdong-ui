import { canvasColor } from '../httpUtils/canvasColor'
import type {
  ScreenshotArrowHead,
  ScreenshotLineStyle,
  ScreenshotPoint,
  ScreenshotShape,
  ScreenshotStyleOptions
} from './annotationTypes'

export interface NormalizedRect {
  x: number
  y: number
  w: number
  h: number
}

let idSeq = 0
export function nextShapeId(prefix = 'shape'): string {
  idSeq += 1
  return `${prefix}-${idSeq}`
}

export function normalizeRect(start: ScreenshotPoint, end: ScreenshotPoint): NormalizedRect
export function normalizeRect(x1: number, y1: number, x2: number, y2: number): NormalizedRect
export function normalizeRect(
  a: ScreenshotPoint | number,
  b: ScreenshotPoint | number,
  c?: number,
  d?: number
): NormalizedRect {
  const startPt: ScreenshotPoint = typeof a === 'number' ? { x: a, y: Number(b) } : a
  const endPt: ScreenshotPoint = typeof c === 'number' ? { x: c, y: Number(d) } : (b as ScreenshotPoint)
  const x1 = startPt.x
  const y1 = startPt.y
  const x2 = endPt.x
  const y2 = endPt.y
  return { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) }
}

export function distance(a: ScreenshotPoint, b: ScreenshotPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function curveControlPoint(start: ScreenshotPoint, end: ScreenshotPoint): ScreenshotPoint {
  return {
    x: (start.x + end.x) / 2 - (end.y - start.y) * 0.22,
    y: (start.y + end.y) / 2 + (end.x - start.x) * 0.22
  }
}

export function curvePointAt(start: ScreenshotPoint, ctrl: ScreenshotPoint, end: ScreenshotPoint, t: number): ScreenshotPoint {
  const u = 1 - t
  return {
    x: u * u * start.x + 2 * u * t * ctrl.x + t * t * end.x,
    y: u * u * start.y + 2 * u * t * ctrl.y + t * t * end.y
  }
}

/** 正交圆角折线路径：主导轴方向取中点分两折（横拖 H-V-H / 竖拖 V-H-V） */
export function elbowPoints(start: ScreenshotPoint, end: ScreenshotPoint): ScreenshotPoint[] {
  const dx = end.x - start.x
  const dy = end.y - start.y
  if (Math.abs(dx) >= Math.abs(dy)) {
    const midX = (start.x + end.x) / 2
    return [
      { x: start.x, y: start.y },
      { x: midX, y: start.y },
      { x: midX, y: end.y },
      { x: end.x, y: end.y }
    ]
  }
  const midY = (start.y + end.y) / 2
  return [
    { x: start.x, y: start.y },
    { x: start.x, y: midY },
    { x: end.x, y: midY },
    { x: end.x, y: end.y }
  ]
}

export type ArrowHeadGeometry =
  | { kind: 'polygon'; points: ScreenshotPoint[] }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'square'; x: number; y: number; size: number }

/** 计算端头几何：from -> to 的末端方向 */
export function arrowHeadGeometry(
  from: ScreenshotPoint,
  to: ScreenshotPoint,
  head: ScreenshotArrowHead,
  lineWidth: number
): ArrowHeadGeometry {
  if (head === 'circle') {
    return { kind: 'circle', cx: to.x, cy: to.y, r: Math.max(3.5, lineWidth * 1.8) }
  }
  const angle = Math.atan2(to.y - from.y, to.x - from.x)
  if (head === 'square') {
    const size = Math.max(7, lineWidth * 3.2)
    return { kind: 'square', x: to.x - size / 2, y: to.y - size / 2, size }
  }
  const size = Math.max(10, lineWidth * 4)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const bx = to.x - cos * size
  const by = to.y - sin * size
  const half = size * 0.55
  return {
    kind: 'polygon',
    points: [
      { x: to.x, y: to.y },
      { x: bx - sin * half, y: by + cos * half },
      { x: bx + sin * half, y: by - cos * half }
    ]
  }
}

export interface ArrowEnd {
  which: 'start' | 'end'
  tip: ScreenshotPoint
  prev: ScreenshotPoint
}

/** 计算需要绘制的箭头头部（起点/终点及朝向参考点） */
export function arrowEnds(points: ScreenshotPoint[], lineStyle: ScreenshotLineStyle, direction: 'none' | 'single' | 'both'): ArrowEnd[] {
  if (direction === 'none' || points.length < 2) return []
  const first = points[0]
  const last = points[points.length - 1]
  let startRef = first
  let endRef = last
  if (lineStyle === 'curve') {
    const ctrl = curveControlPoint(first, last)
    return direction === 'both'
      ? [{ which: 'start', tip: first, prev: ctrl }, { which: 'end', tip: last, prev: ctrl }]
      : [{ which: 'end', tip: last, prev: ctrl }]
  }
  if (lineStyle === 'polyline') {
    startRef = points[1] ?? last
    endRef = points[points.length - 2] ?? first
  } else {
    startRef = points[0]
    endRef = last
    if (direction === 'both') {
      return [
        { which: 'start', tip: first, prev: last },
        { which: 'end', tip: last, prev: first }
      ]
    }
    return [{ which: 'end', tip: last, prev: points[points.length - 2] ?? first }]
  }
  return direction === 'both'
    ? [{ which: 'start', tip: first, prev: startRef }, { which: 'end', tip: last, prev: endRef }]
    : [{ which: 'end', tip: last, prev: endRef }]
}

export function distanceToSegment(p: ScreenshotPoint, a: ScreenshotPoint, b: ScreenshotPoint): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return distance(p, a)
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq))
  return distance(p, { x: a.x + t * dx, y: a.y + t * dy })
}

export function estimateTextWidth(text: string, fontSize: number): number {
  let width = 0
  for (const ch of text) {
    width += (ch.codePointAt(0) ?? 0) > 0xff ? fontSize : fontSize * 0.58
  }
  return width
}

export function textLineHeight(fontSize: number): number {
  return Math.round(fontSize * 1.3)
}

export function textShapeBounds(shape: Extract<ScreenshotShape, { type: 'text' }>, measure?: (t: string) => number) {
  const lines = shape.text.split('\n')
  const lineHeight = textLineHeight(shape.fontSize)
  const widths = lines.map((line) => (measure ? measure(line) : estimateTextWidth(line, shape.fontSize)))
  const width = Math.max(1, ...widths)
  const height = lines.length * lineHeight
  const x = shape.align === 'center' ? shape.x - width / 2 : shape.align === 'right' ? shape.x - width : shape.x
  return { x, y: shape.y, w: width, h: height, lines, lineHeight, widths }
}

function hitPolyline(points: ScreenshotPoint[], p: ScreenshotPoint, tolerance: number): boolean {
  if (points.length === 0) return false
  if (points.length === 1) return distance(p, points[0]) <= tolerance
  for (let i = 1; i < points.length; i++) {
    if (distanceToSegment(p, points[i - 1], points[i]) <= tolerance) return true
  }
  return false
}

export function hitTestShape(shape: ScreenshotShape, p: ScreenshotPoint, tolerance?: number): boolean {
  switch (shape.type) {
    case 'rect':
    case 'mosaic':
    case 'blackout': {
      const tol = tolerance ?? 4
      return p.x >= shape.x - tol && p.x <= shape.x + shape.w + tol && p.y >= shape.y - tol && p.y <= shape.y + shape.h + tol
    }
    case 'ellipse': {
      const tol = tolerance ?? 4
      const rx = Math.max(1, shape.w / 2) + tol
      const ry = Math.max(1, shape.h / 2) + tol
      const nx = (p.x - (shape.x + shape.w / 2)) / rx
      const ny = (p.y - (shape.y + shape.h / 2)) / ry
      return nx * nx + ny * ny <= 1
    }
    case 'magnifier': {
      const tol = tolerance ?? 4
      const w = shape.w * (shape.zoom || 1)
      const h = shape.h * (shape.zoom || 1)
      return p.x >= shape.x - tol && p.x <= shape.x + w + tol && p.y >= shape.y - tol && p.y <= shape.y + h + tol
    }
    case 'counter':
      return distance(p, { x: shape.x, y: shape.y }) <= shape.radius + (tolerance ?? 4)
    case 'text': {
      const tol = tolerance ?? 4
      const b = textShapeBounds(shape)
      return p.x >= b.x - tol && p.x <= b.x + b.w + tol && p.y >= b.y - tol && p.y <= b.y + b.h + tol
    }
    case 'brush':
    case 'highlighter': {
      const tol = tolerance ?? Math.max(6, shape.lineWidth / 2 + 4)
      return hitPolyline(shape.points, p, tol)
    }
    case 'arrow': {
      const tol = tolerance ?? Math.max(6, shape.lineWidth / 2 + 4)
      const pts = shape.points
      if (pts.length < 2) return false
      if (shape.lineStyle === 'curve') {
        const start = pts[0]
        const end = pts[pts.length - 1]
        const ctrl = curveControlPoint(start, end)
        const sampled: ScreenshotPoint[] = []
        for (let i = 0; i <= 32; i++) sampled.push(curvePointAt(start, ctrl, end, i / 32))
        return hitPolyline(sampled, p, tol)
      }
      return hitPolyline(pts, p, tol)
    }
    default:
      return false
  }
}

export function nextCounterValue(shapes: ScreenshotShape[]): number {
  let max = 0
  for (const s of shapes) if (s.type === 'counter' && s.value > max) max = s.value
  return max + 1
}

export function buildDragShape(tool: 'rect' | 'ellipse' | 'mosaic' | 'blackout' | 'magnifier', start: ScreenshotPoint, end: ScreenshotPoint, style: ScreenshotStyleOptions, id = nextShapeId(tool)): ScreenshotShape {
  const r = normalizeRect(start, end)
  switch (tool) {
    case 'rect':
      return { id, type: 'rect', ...r, color: style.color, lineWidth: style.lineWidth }
    case 'ellipse':
      return { id, type: 'ellipse', ...r, color: style.color, lineWidth: style.lineWidth }
    case 'mosaic':
      return { id, type: 'mosaic', ...r, blockSize: style.blockSize }
    case 'blackout':
      return { id, type: 'blackout', ...r }
    case 'magnifier':
      return { id, type: 'magnifier', ...r, zoom: style.zoom, color: style.color, lineWidth: style.lineWidth }
  }
}

/** 把 CSS 变量颜色解析成 input[type=color] 可识别的 #rrggbb */
export function toHexColor(color: string | undefined, fallbackRgb = '239,68,68'): string {
  const resolved = canvasColor(color, '')
  const m = resolved.match(/rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/i)
  const parts = m ? [Number(m[1]), Number(m[2]), Number(m[3])] : resolved.startsWith('#') ? null : fallbackRgb.split(',').map(Number)
  if (resolved.startsWith('#') && /^#[0-9a-f]{3}$/i.test(resolved)) {
    return '#' + resolved.slice(1).split('').map((c) => c + c).join('')
  }
  if (!parts) return '#' + fallbackRgb.split(',').map((n) => Number(n).toString(16).padStart(2, '0')).join('')
  return '#' + parts.map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0')).join('')
}
