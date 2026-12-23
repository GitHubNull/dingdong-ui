import { shapeBounds, translateShape, type BoxHandle } from './annotationEditing'
import type { NormalizedRect } from './annotationGeometry'
import type { ScreenshotPoint, ScreenshotShape } from './annotationTypes'

export type SnapAxis = 'x' | 'y'
export type SnapLabelKey =
  | 'alignLeft' | 'alignRight' | 'alignCenterX'
  | 'alignTop' | 'alignBottom' | 'alignCenterY'
  | 'canvasLeft' | 'canvasRight' | 'canvasCenterX'
  | 'canvasTop' | 'canvasBottom' | 'canvasCenterY'
  | 'guide' | 'edgeAlign'

export interface SnapLine {
  axis: SnapAxis
  pos: number
  label: SnapLabelKey
}

export interface SnapGuideRef {
  axis: SnapAxis
  pos: number
}

type TargetKind = 'canvas-start' | 'canvas-center' | 'canvas-end' | 'guide' | 'shape-start' | 'shape-center' | 'shape-end'
interface SnapTarget {
  pos: number
  kind: TargetKind
}

export interface SnapTargets {
  x: SnapTarget[]
  y: SnapTarget[]
}

export interface SnapOptions {
  targets: SnapTargets
  threshold: number
}

export const SNAP_THRESHOLD_PX = 6

export interface SnapOptionSources {
  displayShapes: { value: ScreenshotShape[] }
  guides?: { value: SnapGuideRef[] }
  imgWidth: { value: number }
  imgHeight: { value: number }
  viewScale?: { value: number }
  snapEnabled?: { value: boolean }
  setSnapLines?: (lines: SnapLine[]) => void
}

export function snapCtxFrom(sources: SnapOptionSources, excludeId: string | null, altKey: boolean): SnapOptions | null {
  if (!sources.snapEnabled?.value || !sources.viewScale) return null
  return makeSnapOptions({
    shapes: sources.displayShapes.value, excludeId,
    guides: sources.guides?.value ?? [],
    imgWidth: sources.imgWidth.value, imgHeight: sources.imgHeight.value,
    scale: sources.viewScale.value, enabled: sources.snapEnabled.value, altKey
  })
}

export function collectSnapTargets(
  shapes: ScreenshotShape[],
  excludeId: string | null,
  guides: SnapGuideRef[],
  imgWidth: number,
  imgHeight: number
): SnapTargets {
  const x: SnapTarget[] = [
    { pos: 0, kind: 'canvas-start' },
    { pos: imgWidth / 2, kind: 'canvas-center' },
    { pos: imgWidth, kind: 'canvas-end' }
  ]
  const y: SnapTarget[] = [
    { pos: 0, kind: 'canvas-start' },
    { pos: imgHeight / 2, kind: 'canvas-center' },
    { pos: imgHeight, kind: 'canvas-end' }
  ]
  for (const g of guides) {
    if (g.axis === 'x') x.push({ pos: g.pos, kind: 'guide' })
    else y.push({ pos: g.pos, kind: 'guide' })
  }
  for (const shape of shapes) {
    if (excludeId && shape.id === excludeId) continue
    const b = shapeBounds(shape)
    x.push({ pos: b.x, kind: 'shape-start' }, { pos: b.x + b.w / 2, kind: 'shape-center' }, { pos: b.x + b.w, kind: 'shape-end' })
    y.push({ pos: b.y, kind: 'shape-start' }, { pos: b.y + b.h / 2, kind: 'shape-center' }, { pos: b.y + b.h, kind: 'shape-end' })
  }
  return { x, y }
}

export function makeSnapOptions(input: {
  shapes: ScreenshotShape[]
  excludeId: string | null
  guides: SnapGuideRef[]
  imgWidth: number
  imgHeight: number
  scale: number
  enabled: boolean
  altKey?: boolean
}): SnapOptions | null {
  if (!input.enabled || input.altKey || input.imgWidth <= 0 || input.imgHeight <= 0) return null
  const scale = Math.max(0.05, input.scale || 1)
  return {
    targets: collectSnapTargets(input.shapes, input.excludeId, input.guides, input.imgWidth, input.imgHeight),
    threshold: SNAP_THRESHOLD_PX / scale
  }
}

type EdgeKey = 'start' | 'center' | 'end'

function labelFor(axis: SnapAxis, source: EdgeKey, kind: TargetKind): SnapLabelKey {
  if (kind === 'guide') return 'guide'
  if (kind === 'canvas-start') return axis === 'x' ? 'canvasLeft' : 'canvasTop'
  if (kind === 'canvas-center') return axis === 'x' ? 'canvasCenterX' : 'canvasCenterY'
  if (kind === 'canvas-end') return axis === 'x' ? 'canvasRight' : 'canvasBottom'
  if (source === 'center' && kind === 'shape-center') return axis === 'x' ? 'alignCenterX' : 'alignCenterY'
  if (axis === 'x') {
    if (source === 'start' && kind === 'shape-start') return 'alignLeft'
    if (source === 'end' && kind === 'shape-end') return 'alignRight'
  } else {
    if (source === 'start' && kind === 'shape-start') return 'alignTop'
    if (source === 'end' && kind === 'shape-end') return 'alignBottom'
  }
  return 'edgeAlign'
}

function bestSnap(
  axis: SnapAxis,
  sources: Array<{ key: EdgeKey; value: number }>,
  targets: SnapTarget[],
  threshold: number
): { delta: number; line: SnapLine } | null {
  let best: { abs: number; delta: number; line: SnapLine } | null = null
  for (const s of sources) {
    for (const t of targets) {
      const delta = t.pos - s.value
      const abs = Math.abs(delta)
      if (abs > threshold + 1e-9) continue
      if (!best || abs < best.abs - 1e-9) {
        best = { abs, delta, line: { axis, pos: t.pos, label: labelFor(axis, s.key, t.kind) } }
      }
    }
  }
  return best ? { delta: best.delta, line: best.line } : null
}

export function snapBoxTranslation(
  bounds: NormalizedRect,
  opts: SnapOptions
): { dx: number; dy: number; lines: SnapLine[] } {
  const xSources: Array<{ key: EdgeKey; value: number }> = [
    { key: 'start', value: bounds.x },
    { key: 'center', value: bounds.x + bounds.w / 2 },
    { key: 'end', value: bounds.x + bounds.w }
  ]
  const ySources: Array<{ key: EdgeKey; value: number }> = [
    { key: 'start', value: bounds.y },
    { key: 'center', value: bounds.y + bounds.h / 2 },
    { key: 'end', value: bounds.y + bounds.h }
  ]
  const sx = bestSnap('x', xSources, opts.targets.x, opts.threshold)
  const sy = bestSnap('y', ySources, opts.targets.y, opts.threshold)
  const lines: SnapLine[] = []
  if (sx) lines.push(sx.line)
  if (sy) lines.push(sy.line)
  return { dx: sx?.delta ?? 0, dy: sy?.delta ?? 0, lines }
}

export function snapShape(
  shape: ScreenshotShape,
  ctx: SnapOptions | null
): { shape: ScreenshotShape; lines: SnapLine[] } {
  if (!ctx) return { shape, lines: [] }
  const { dx, dy, lines } = snapBoxTranslation(shapeBounds(shape), ctx)
  return { shape: dx !== 0 || dy !== 0 ? translateShape(shape, dx, dy) : shape, lines }
}

export function snapPoint(
  p: ScreenshotPoint,
  ctx: SnapOptions | null,
  sourceKeys: { x?: EdgeKey; y?: EdgeKey } = {}
): { point: ScreenshotPoint; lines: SnapLine[] } {
  if (!ctx) return { point: p, lines: [] }
  const xKey = sourceKeys.x ?? 'center'
  const yKey = sourceKeys.y ?? 'center'
  const sx = bestSnap('x', [{ key: xKey, value: p.x }], ctx.targets.x, ctx.threshold)
  const sy = bestSnap('y', [{ key: yKey, value: p.y }], ctx.targets.y, ctx.threshold)
  const lines: SnapLine[] = []
  if (sx) lines.push(sx.line)
  if (sy) lines.push(sy.line)
  return { point: { x: p.x + (sx?.delta ?? 0), y: p.y + (sy?.delta ?? 0) }, lines }
}

/** 缩放控制点吸附：仅吸附当前控制点拖动方向对应的边（w/e 吸附 X、n/s 吸附 Y） */
export function snapResizePoint(
  handle: BoxHandle,
  p: ScreenshotPoint,
  ctx: SnapOptions | null
): { point: ScreenshotPoint; lines: SnapLine[] } {
  if (!ctx) return { point: p, lines: [] }
  const xKey: EdgeKey | null = handle.includes('w') ? 'start' : handle.includes('e') ? 'end' : null
  const yKey: EdgeKey | null = handle.includes('n') ? 'start' : handle.includes('s') ? 'end' : null
  const point = { ...p }
  const lines: SnapLine[] = []
  if (xKey) {
    const sx = bestSnap('x', [{ key: xKey, value: p.x }], ctx.targets.x, ctx.threshold)
    if (sx) {
      point.x += sx.delta
      lines.push(sx.line)
    }
  }
  if (yKey) {
    const sy = bestSnap('y', [{ key: yKey, value: p.y }], ctx.targets.y, ctx.threshold)
    if (sy) {
      point.y += sy.delta
      lines.push(sy.line)
    }
  }
  return { point, lines }
}
