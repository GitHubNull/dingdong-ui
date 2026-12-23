import { canvasColor } from '../httpUtils/canvasColor'
import { arrowEnds, arrowHeadGeometry, curveControlPoint, distance, textShapeBounds } from './annotationGeometry'
import { selectionGeometry } from './annotationEditing'
import { HIGHLIGHTER_OPACITY, type ScreenshotShape, type ScreenshotWatermark } from './annotationTypes'

type Ctx2D = CanvasRenderingContext2D

function safeMeasure(ctx: Ctx2D, text: string, fontSize: number): number {
  try {
    if (typeof ctx.measureText === 'function') {
      const w = ctx.measureText(text)?.width
      if (typeof w === 'number' && w > 0) return w
    }
  } catch {
    // ignore measure errors and fall back to estimate
  }
  return Math.max(1, text.length * fontSize * 0.6)
}

function drawArrowHead(ctx: Ctx2D, tip: { x: number; y: number }, prev: { x: number; y: number }, shape: Extract<ScreenshotShape, { type: 'arrow' }>, head = shape.head) {
  const geom = arrowHeadGeometry(prev, tip, head, shape.lineWidth)
  ctx.save()
  ctx.fillStyle = canvasColor(shape.color)
  if (geom.kind === 'circle') {
    ctx.beginPath()
    ctx.arc(geom.cx, geom.cy, geom.r, 0, Math.PI * 2)
    ctx.fill()
  } else if (geom.kind === 'square') {
    ctx.fillRect(geom.x, geom.y, geom.size, geom.size)
  } else {
    const [p0, p1, p2] = geom.points
    ctx.beginPath()
    ctx.moveTo(p0.x, p0.y)
    ctx.lineTo(p1.x, p1.y)
    ctx.lineTo(p2.x, p2.y)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

const ELBOW_CORNER_RADIUS = 12

/** 正交折线拐角用 arcTo 做圆角过渡（半径按相邻半段长钳制） */
function strokeRoundedPolyline(ctx: Ctx2D, pts: { x: number; y: number }[]): void {
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1]
    const cur = pts[i]
    const next = pts[i + 1]
    const r = Math.min(ELBOW_CORNER_RADIUS, distance(prev, cur) / 2, distance(cur, next) / 2)
    const cross = (cur.x - prev.x) * (next.y - cur.y) - (cur.y - prev.y) * (next.x - cur.x)
    if (r < 0.5 || Math.abs(cross) < 1e-6) ctx.lineTo(cur.x, cur.y)
    else ctx.arcTo(cur.x, cur.y, next.x, next.y, r)
  }
}

function drawMosaic(ctx: Ctx2D, shape: Extract<ScreenshotShape, { type: 'mosaic' }>) {
  const x = Math.round(shape.x)
  const y = Math.round(shape.y)
  const w = Math.max(1, Math.round(shape.w))
  const h = Math.max(1, Math.round(shape.h))
  const block = Math.max(2, Math.round(shape.blockSize || 12))
  const source = ctx.canvas
  let saved = false
  try {
    const tmp = document.createElement('canvas')
    tmp.width = w
    tmp.height = h
    const tmpCtx = tmp.getContext('2d')
    const sw = Math.max(1, Math.round(w / block))
    const sh = Math.max(1, Math.round(h / block))
    const small = document.createElement('canvas')
    small.width = sw
    small.height = sh
    const smallCtx = small.getContext('2d')
    ctx.save()
    saved = true
    ctx.imageSmoothingEnabled = false
    if (tmpCtx && smallCtx && source) {
      tmpCtx.drawImage(source, x, y, w, h, 0, 0, w, h)
      smallCtx.drawImage(tmp, 0, 0, w, h, 0, 0, sw, sh)
      ctx.drawImage(small, 0, 0, sw, sh, x, y, w, h)
    } else if (source) {
      ctx.drawImage(source, x, y, w, h, x, y, w, h)
    }
    ctx.restore()
    saved = false
  } catch {
    if (saved) ctx.restore()
    ctx.save()
    ctx.fillStyle = 'rgb(209 213 219)'
    ctx.fillRect(x, y, w, h)
    ctx.restore()
  }
}

function drawMagnifier(ctx: Ctx2D, shape: Extract<ScreenshotShape, { type: 'magnifier' }>, baseCanvas?: HTMLCanvasElement | null) {
  const dw = shape.w * (shape.zoom || 2)
  const dh = shape.h * (shape.zoom || 2)
  ctx.save()
  ctx.imageSmoothingEnabled = true
  const src = baseCanvas ?? ctx.canvas
  try {
    if (src) ctx.drawImage(src, shape.x, shape.y, shape.w, shape.h, shape.x, shape.y, dw, dh)
  } catch {
    // ignore drawImage errors when source is not ready
  }
  ctx.strokeStyle = canvasColor(shape.color)
  ctx.lineWidth = shape.lineWidth
  ctx.strokeRect(shape.x, shape.y, dw, dh)
  ctx.restore()
}

export function drawShape(ctx: Ctx2D, shape: ScreenshotShape, baseCanvas?: HTMLCanvasElement | null): void {
  switch (shape.type) {
    case 'rect':
      ctx.save()
      ctx.strokeStyle = canvasColor(shape.color)
      ctx.lineWidth = shape.lineWidth
      ctx.strokeRect(shape.x, shape.y, shape.w, shape.h)
      ctx.restore()
      break
    case 'ellipse': {
      ctx.save()
      ctx.strokeStyle = canvasColor(shape.color)
      ctx.lineWidth = shape.lineWidth
      ctx.beginPath()
      ctx.ellipse(shape.x + shape.w / 2, shape.y + shape.h / 2, Math.max(0.1, shape.w / 2), Math.max(0.1, shape.h / 2), 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
      break
    }
    case 'arrow': {
      const pts = shape.points
      if (pts.length < 2) break
      ctx.save()
      ctx.strokeStyle = canvasColor(shape.color)
      ctx.lineWidth = shape.lineWidth
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      const first = pts[0]
      const last = pts[pts.length - 1]
      ctx.moveTo(first.x, first.y)
      if (shape.lineStyle === 'curve' && pts.length === 2) {
        const ctrl = curveControlPoint(first, last)
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, last.x, last.y)
      } else if (shape.lineStyle === 'polyline') {
        strokeRoundedPolyline(ctx, pts)
        ctx.lineTo(last.x, last.y)
      } else {
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
      }
      ctx.stroke()
      ctx.restore()
      for (const end of arrowEnds(pts, shape.lineStyle, shape.direction)) {
        const head = end.which === 'start' ? (shape.startHead ?? shape.head) : shape.head
        drawArrowHead(ctx, end.tip, end.prev, shape, head)
      }
      break
    }
    case 'brush': {
      const pts = shape.points
      if (pts.length === 0) break
      ctx.save()
      ctx.strokeStyle = canvasColor(shape.color)
      ctx.lineWidth = shape.lineWidth
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      if (pts.length === 1) ctx.lineTo(pts[0].x + 0.1, pts[0].y)
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
      ctx.stroke()
      ctx.restore()
      break
    }
    case 'highlighter': {
      const pts = shape.points
      if (pts.length === 0) break
      ctx.save()
      ctx.globalCompositeOperation = 'multiply'
      ctx.globalAlpha = HIGHLIGHTER_OPACITY
      ctx.strokeStyle = canvasColor(shape.color, 'rgb(253 224 71)')
      ctx.lineWidth = shape.lineWidth
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      if (pts.length === 1) ctx.lineTo(pts[0].x + 0.1, pts[0].y)
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
      ctx.stroke()
      ctx.restore()
      break
    }
    case 'mosaic':
      drawMosaic(ctx, shape)
      break
    case 'blackout':
      ctx.save()
      ctx.fillStyle = canvasColor('rgb(0 0 0)')
      ctx.fillRect(shape.x, shape.y, shape.w, shape.h)
      ctx.restore()
      break
    case 'text': {
      ctx.save()
      ctx.font = `${shape.bold ? 'bold ' : ''}${shape.fontSize}px sans-serif`
      ctx.textAlign = shape.align
      ctx.textBaseline = 'top'
      const measure = (t: string) => safeMeasure(ctx, t, shape.fontSize)
      const b = textShapeBounds(shape, measure)
      const pad = 4
      if (shape.bgColor) {
        ctx.fillStyle = canvasColor(shape.bgColor)
        ctx.fillRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2)
      }
      ctx.fillStyle = canvasColor(shape.color)
      b.lines.forEach((line, i) => {
        ctx.fillText(line, shape.x, shape.y + i * b.lineHeight)
      })
      ctx.restore()
      break
    }
    case 'counter':
      ctx.save()
      ctx.fillStyle = canvasColor(shape.bgColor)
      ctx.beginPath()
      ctx.arc(shape.x, shape.y, shape.radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = canvasColor(shape.color)
      ctx.font = `bold ${Math.max(8, Math.round(shape.radius * 1.1))}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(shape.value), shape.x, shape.y)
      ctx.restore()
      break
    case 'magnifier':
      drawMagnifier(ctx, shape, baseCanvas)
      break
    default:
      break
  }
}

export function drawWatermark(ctx: Ctx2D, width: number, height: number, wm?: ScreenshotWatermark | null): void {
  if (!wm || !wm.enabled || !wm.text || !wm.text.trim()) return
  const w = Math.max(1, width)
  const h = Math.max(1, height)
  const gapX = Math.max(40, wm.gapX ?? 200)
  const gapY = Math.max(30, wm.gapY ?? 130)
  ctx.save()
  ctx.globalAlpha = wm.opacity ?? 0.16
  ctx.fillStyle = canvasColor(wm.color, 'rgb(75 85 99)')
  ctx.font = `${wm.fontSize ?? 22}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.translate(w / 2, h / 2)
  ctx.rotate(((wm.angle ?? -30) * Math.PI) / 180)
  const diag = Math.hypot(w, h)
  for (let y = -diag / 2; y <= diag / 2; y += gapY) {
    for (let x = -diag / 2; x <= diag / 2; x += gapX) {
      ctx.fillText(wm.text, x, y)
    }
  }
  ctx.restore()
}

const SELECTION_COLOR = 'rgb(59 130 246)'
const HANDLE_SIZE = 9

function drawSelectionOverlay(ctx: Ctx2D, shape: ScreenshotShape): void {
  const geo = selectionGeometry(shape)
  const pad = 3
  ctx.save()
  ctx.strokeStyle = SELECTION_COLOR
  ctx.lineWidth = 1.5
  if (typeof ctx.setLineDash === 'function') ctx.setLineDash([5, 3])
  ctx.strokeRect(geo.box.x - pad, geo.box.y - pad, Math.max(1, geo.box.w + pad * 2), Math.max(1, geo.box.h + pad * 2))
  if (typeof ctx.setLineDash === 'function') ctx.setLineDash([])
  ctx.fillStyle = 'rgb(255 255 255)'
  for (const h of geo.handles) {
    const half = HANDLE_SIZE / 2
    ctx.fillRect(h.point.x - half, h.point.y - half, HANDLE_SIZE, HANDLE_SIZE)
    ctx.strokeRect(h.point.x - half, h.point.y - half, HANDLE_SIZE, HANDLE_SIZE)
  }
  ctx.restore()
}

export interface RenderSceneOptions {
  width: number
  height: number
  baseCanvas?: HTMLCanvasElement | null
  shapes: ScreenshotShape[]
  watermark?: ScreenshotWatermark
  draft?: ScreenshotShape | null
  selectedShape?: ScreenshotShape | null
}

export function renderScene(ctx: Ctx2D, options: RenderSceneOptions): void {
  const { width, height, baseCanvas, shapes, watermark, draft, selectedShape } = options
  if (typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, width, height)
  if (baseCanvas) {
    try {
      ctx.drawImage(baseCanvas, 0, 0, width, height)
    } catch {
      // ignore invalid base image
    }
  }
  for (const shape of shapes) drawShape(ctx, shape, baseCanvas)
  if (draft) drawShape(ctx, draft, baseCanvas)
  drawWatermark(ctx, width, height, watermark)
  if (selectedShape) drawSelectionOverlay(ctx, selectedShape)
}
