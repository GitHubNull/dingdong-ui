import { ref, type Ref } from 'vue'

export type GuideAxis = 'x' | 'y'

export interface ScreenshotGuide {
  id: string
  axis: GuideAxis
  pos: number
}

export interface GuideDragState {
  id: string
  axis: GuideAxis
  isNew: boolean
  outside: boolean
  originalPos: number | null
}

export interface GuidesOptions {
  imgWidth: Ref<number>
  imgHeight: Ref<number>
  scale: Ref<number>
  canvasRef: Ref<HTMLCanvasElement | null>
  hasBase: Ref<boolean>
  canManipulate: () => boolean
}

export function useScreenshotGuides(opts: GuidesOptions) {
  const guides = ref<ScreenshotGuide[]>([])
  const activeGuide = ref<GuideDragState | null>(null)
  let seq = 0

  function limitFor(axis: GuideAxis): number {
    return axis === 'x' ? opts.imgWidth.value : opts.imgHeight.value
  }

  function clampPos(axis: GuideAxis, v: number): number {
    return Math.min(limitFor(axis), Math.max(0, v))
  }

  function clientToImage(clientX: number, clientY: number) {
    const c = opts.canvasRef.value
    if (!c) return null
    const r = c.getBoundingClientRect()
    const w = r.width || opts.imgWidth.value * opts.scale.value || 1
    const h = r.height || opts.imgHeight.value * opts.scale.value || 1
    return {
      x: (clientX - r.left) * (opts.imgWidth.value / w),
      y: (clientY - r.top) * (opts.imgHeight.value / h),
      inside: clientX >= r.left && clientX <= r.left + w && clientY >= r.top && clientY <= r.top + h
    }
  }

  function updateGuidePos(id: string, pos: number) {
    guides.value = guides.value.map((g) => (g.id === id ? { ...g, pos } : g))
  }

  function removeGuide(id: string) {
    guides.value = guides.value.filter((g) => g.id !== id)
    if (activeGuide.value?.id === id) endDrag()
  }

  function onWindowPointerMove(e: PointerEvent) {
    const act = activeGuide.value
    if (!act) return
    const pt = clientToImage(e.clientX, e.clientY)
    if (!pt) return
    const pos = clampPos(act.axis, act.axis === 'x' ? pt.x : pt.y)
    updateGuidePos(act.id, pos)
    activeGuide.value = { ...act, outside: !pt.inside }
  }

  function onWindowPointerUp(e: PointerEvent) {
    const act = activeGuide.value
    if (!act) {
      endDrag()
      return
    }
    const pt = clientToImage(e.clientX, e.clientY)
    if (pt) {
      const pos = clampPos(act.axis, act.axis === 'x' ? pt.x : pt.y)
      updateGuidePos(act.id, pos)
      if (!pt.inside) guides.value = guides.value.filter((g) => g.id !== act.id)
    } else if (act.outside) {
      guides.value = guides.value.filter((g) => g.id !== act.id)
    }
    endDrag()
  }

  function onWindowPointerCancel() {
    cancelDrag()
  }

  function onWindowKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && activeGuide.value) {
      e.stopPropagation()
      e.preventDefault()
      cancelDrag()
    }
  }

  function beginDrag(state: GuideDragState) {
    activeGuide.value = state
    if (typeof window === 'undefined') return
    window.addEventListener('pointermove', onWindowPointerMove)
    window.addEventListener('pointerup', onWindowPointerUp)
    window.addEventListener('pointercancel', onWindowPointerCancel)
    window.addEventListener('keydown', onWindowKeyDown)
  }

  function endDrag() {
    activeGuide.value = null
    if (typeof window === 'undefined') return
    window.removeEventListener('pointermove', onWindowPointerMove)
    window.removeEventListener('pointerup', onWindowPointerUp)
    window.removeEventListener('pointercancel', onWindowPointerCancel)
    window.removeEventListener('keydown', onWindowKeyDown)
  }

  function cancelDrag() {
    const act = activeGuide.value
    if (!act) return
    if (act.isNew) guides.value = guides.value.filter((g) => g.id !== act.id)
    else if (act.originalPos !== null) updateGuidePos(act.id, act.originalPos)
    endDrag()
  }

  function onRulerPointerDown(e: PointerEvent, axis: GuideAxis) {
    if (!opts.hasBase.value || opts.imgWidth.value <= 0 || opts.imgHeight.value <= 0) return
    e.preventDefault()
    const pt = clientToImage(e.clientX, e.clientY)
    if (!pt) return
    const pos = clampPos(axis, axis === 'x' ? pt.x : pt.y)
    seq += 1
    const id = `guide-${axis}-${seq}`
    guides.value = [...guides.value, { id, axis, pos }]
    beginDrag({ id, axis, isNew: true, outside: !pt.inside, originalPos: null })
  }

  function onGuidePointerDown(e: PointerEvent, guide: ScreenshotGuide) {
    if (!opts.canManipulate()) return
    e.stopPropagation()
    e.preventDefault()
    beginDrag({ id: guide.id, axis: guide.axis, isNew: false, outside: false, originalPos: guide.pos })
  }

  function onGuideDblClick(e: MouseEvent, guide: ScreenshotGuide) {
    if (!opts.canManipulate()) return
    e.stopPropagation()
    removeGuide(guide.id)
  }

  function clearGuides() {
    endDrag()
    guides.value = []
  }

  return {
    guides, activeGuide, clearGuides, removeGuide,
    onRulerPointerDown, onGuidePointerDown, onGuideDblClick, cancelDrag
  }
}
