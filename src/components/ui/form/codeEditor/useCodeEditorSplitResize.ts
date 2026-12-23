import { computed, onBeforeUnmount, ref, watch, type CSSProperties } from 'vue'
import type { CodeEditorSplitLayout } from '../../types/form'

export const SPLIT_MIN_RATIO = 0.15
export const SPLIT_MAX_RATIO = 0.85

export function clampSplitRatio(value: number): number {
  if (!Number.isFinite(value)) return 0.5
  return Math.round(Math.min(SPLIT_MAX_RATIO, Math.max(SPLIT_MIN_RATIO, value)) * 1000) / 1000
}

interface SplitResizeOptions {
  layout: () => CodeEditorSplitLayout
  modelRatio: () => number | undefined
  onRatioChange: (ratio: number) => void
  onLayoutChange: () => void
}

export function useCodeEditorSplitResize(options: SplitResizeOptions) {
  const viewsRef = ref<HTMLElement>()
  const splitRatio = ref(clampSplitRatio(options.modelRatio() ?? 0.5))
  const splitDragging = ref(false)
  let startPos = 0
  let startRatio = 0.5
  let spanSize = 1
  let previousUserSelect = ''
  let previousCursor = ''

  const isHorizontal = computed(() => options.layout() === 'horizontal')

  watch(() => options.modelRatio(), value => {
    if (value !== undefined) splitRatio.value = clampSplitRatio(value)
  })

  function applyRatio(next: number): void {
    const clamped = clampSplitRatio(next)
    splitRatio.value = clamped
    options.onRatioChange(clamped)
    options.onLayoutChange()
  }

  function paneCellStyle(key: 'a' | 'b'): CSSProperties | undefined {
    if (options.layout() === 'off') return undefined
    const growA = splitRatio.value
    const growB = Math.round((1 - growA) * 1000) / 1000
    return { flexGrow: key === 'a' ? growA : growB, flexBasis: '0%', order: key === 'a' ? 1 : 3 }
  }

  function onMouseMove(event: MouseEvent): void {
    if (!splitDragging.value) return
    const current = isHorizontal.value ? event.clientX : event.clientY
    applyRatio(startRatio + (current - startPos) / spanSize)
  }

  function stopSplitDrag(): void {
    if (!splitDragging.value) return
    splitDragging.value = false
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', stopSplitDrag)
    document.body.style.userSelect = previousUserSelect
    document.body.style.cursor = previousCursor
  }

  function startSplitDrag(event: MouseEvent): void {
    if (event.button !== 0 || options.layout() === 'off' || splitDragging.value) return
    const rect = viewsRef.value?.getBoundingClientRect()
    if (!rect) return
    spanSize = isHorizontal.value ? rect.width : rect.height
    if (!Number.isFinite(spanSize) || spanSize <= 0) return
    event.preventDefault()
    startPos = isHorizontal.value ? event.clientX : event.clientY
    startRatio = splitRatio.value
    previousUserSelect = document.body.style.userSelect
    previousCursor = document.body.style.cursor
    document.body.style.userSelect = 'none'
    document.body.style.cursor = isHorizontal.value ? 'col-resize' : 'row-resize'
    splitDragging.value = true
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', stopSplitDrag)
  }

  function resetSplitRatio(): void { applyRatio(0.5) }

  function onSplitDividerKeydown(event: KeyboardEvent): void {
    const step = event.shiftKey ? 0.1 : 0.05
    let delta = 0
    if (isHorizontal.value) {
      if (event.key === 'ArrowLeft') delta = -step
      else if (event.key === 'ArrowRight') delta = step
    } else {
      if (event.key === 'ArrowUp') delta = -step
      else if (event.key === 'ArrowDown') delta = step
    }
    if (delta === 0) return
    event.preventDefault()
    applyRatio(splitRatio.value + delta)
  }

  watch(() => options.layout(), value => { if (value === 'off') stopSplitDrag() })
  onBeforeUnmount(stopSplitDrag)

  return { viewsRef, splitRatio, splitDragging, paneCellStyle, startSplitDrag, stopSplitDrag, resetSplitRatio, onSplitDividerKeydown }
}
