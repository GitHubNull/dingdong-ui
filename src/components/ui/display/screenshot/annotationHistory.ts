import type { ScreenshotShape } from './annotationTypes'

export interface AnnotationHistory {
  past: ScreenshotShape[][]
  present: ScreenshotShape[]
  future: ScreenshotShape[][]
}

export function cloneShapes(shapes: ScreenshotShape[]): ScreenshotShape[] {
  return shapes.map((shape) => {
    if ('points' in shape) {
      return { ...shape, points: shape.points.map((p) => ({ ...p })) }
    }
    return { ...shape }
  })
}

export function createHistory(initial: ScreenshotShape[] = []): AnnotationHistory {
  return { past: [], present: cloneShapes(initial), future: [] }
}

export function pushHistory(
  state: AnnotationHistory,
  shapes: ScreenshotShape[],
  maxHistory = 50
): AnnotationHistory {
  const limit = Math.max(1, Math.floor(maxHistory || 50))
  const past = [...state.past, cloneShapes(state.present)]
  if (past.length > limit) past.splice(0, past.length - limit)
  return {
    past,
    present: cloneShapes(shapes),
    future: []
  }
}

export function undoHistory(state: AnnotationHistory): AnnotationHistory {
  if (state.past.length === 0) return state
  const past = state.past.slice(0, -1)
  const previous = state.past[state.past.length - 1]
  return {
    past,
    present: cloneShapes(previous),
    future: [cloneShapes(state.present), ...state.future]
  }
}

export function redoHistory(state: AnnotationHistory): AnnotationHistory {
  if (state.future.length === 0) return state
  const [next, ...future] = state.future
  return {
    past: [...state.past, cloneShapes(state.present)],
    present: cloneShapes(next),
    future
  }
}

export function canUndoHistory(state: AnnotationHistory): boolean {
  return state.past.length > 0
}

export function canRedoHistory(state: AnnotationHistory): boolean {
  return state.future.length > 0
}
