import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch, type Ref } from 'vue'
import type { ScreenshotPoint } from './annotationTypes'

export type ScreenshotViewMode = 'fit' | 'actual' | 'zoom'

export const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.25, 1.5, 2, 3, 4]
const MIN_SCALE = ZOOM_STEPS[0]
const MAX_SCALE = ZOOM_STEPS[ZOOM_STEPS.length - 1]
const STAGE_PADDING = 12

export interface ViewportOptions {
  imgWidth: Ref<number>
  imgHeight: Ref<number>
  hasBase: Ref<boolean>
  workspaceRef: Ref<HTMLElement | null>
  stageRef: Ref<HTMLElement | null>
  canvasRef: Ref<HTMLCanvasElement | null>
}

interface ScrollAnchor {
  clientX: number
  clientY: number
  imgX: number
  imgY: number
}

export function useScreenshotViewport(opts: ViewportOptions) {
  const viewMode = ref<ScreenshotViewMode>('fit')
  const viewZoom = ref(1)
  const layout = reactive({ wsW: 0, wsH: 0, originX: 0, originY: 0, stageW: 0, stageH: 0 })
  const pointer = ref<ScreenshotPoint | null>(null)

  const fitScale = computed(() => {
    const w = opts.imgWidth.value
    const h = opts.imgHeight.value
    if (w <= 0 || h <= 0) return 1
    if (layout.wsW <= 0 || layout.wsH <= 0) return 1
    const availW = Math.max(1, layout.wsW - STAGE_PADDING * 2)
    const availH = Math.max(1, layout.wsH - STAGE_PADDING * 2)
    return Math.max(0.01, Math.min(1, availW / w, availH / h))
  })

  const scale = computed(() => {
    if (viewMode.value === 'fit') return fitScale.value
    if (viewMode.value === 'actual') return 1
    return viewZoom.value
  })

  const viewportRect = computed(() => {
    const s = scale.value || 1
    const w = layout.wsW
    const h = layout.wsH
    if (w <= 0 || h <= 0) return { x: 0, y: 0, w: opts.imgWidth.value, h: opts.imgHeight.value }
    const x = Math.max(0, -layout.originX / s)
    const y = Math.max(0, -layout.originY / s)
    return {
      x,
      y,
      w: Math.max(0, Math.min(opts.imgWidth.value - x, w / s)),
      h: Math.max(0, Math.min(opts.imgHeight.value - y, h / s))
    }
  })

  function updateLayout() {
    const ws = opts.workspaceRef.value
    if (!ws) return
    const wsRect = ws.getBoundingClientRect()
    const w = ws.clientWidth || wsRect.width || layout.wsW || 0
    const h = ws.clientHeight || wsRect.height || layout.wsH || 0
    if (w > 0 && layout.wsW !== w) layout.wsW = w
    if (h > 0 && layout.wsH !== h) layout.wsH = h
    const s = scale.value
    const sw = opts.imgWidth.value * s
    const sh = opts.imgHeight.value * s
    const stRect = opts.stageRef.value?.getBoundingClientRect()
    if (stRect && stRect.width > 0 && stRect.height > 0) {
      layout.originX = stRect.left - wsRect.left
      layout.originY = stRect.top - wsRect.top
      layout.stageW = stRect.width
      layout.stageH = stRect.height
    } else {
      layout.stageW = sw
      layout.stageH = sh
      layout.originX = w > 0 ? (w - sw) / 2 : 0
      layout.originY = h > 0 ? (h - sh) / 2 : 0
    }
  }

  function measureWorkspace() {
    updateLayout()
  }

  function onWorkspaceScroll() {
    updateLayout()
  }

  function updatePointer(e: MouseEvent) {
    const c = opts.canvasRef.value
    if (!c) return
    const r = c.getBoundingClientRect()
    const rw = r.width || opts.imgWidth.value * scale.value || 1
    const rh = r.height || opts.imgHeight.value * scale.value || 1
    pointer.value = {
      x: (e.clientX - r.left) * (opts.imgWidth.value / rw),
      y: (e.clientY - r.top) * (opts.imgHeight.value / rh)
    }
  }

  function clearPointer() {
    pointer.value = null
  }

  function captureAnchor(anchor?: { clientX: number; clientY: number }): ScrollAnchor | null {
    const ws = opts.workspaceRef.value
    if (!ws || opts.imgWidth.value <= 0) return null
    const wsRect = ws.getBoundingClientRect()
    const cx = anchor?.clientX ?? wsRect.left + ws.clientWidth / 2
    const cy = anchor?.clientY ?? wsRect.top + ws.clientHeight / 2
    const s = scale.value || 1
    return {
      clientX: cx,
      clientY: cy,
      imgX: (cx - wsRect.left - layout.originX) / s,
      imgY: (cy - wsRect.top - layout.originY) / s
    }
  }

  function restoreAnchor(a: ScrollAnchor) {
    const ws = opts.workspaceRef.value
    const st = opts.stageRef.value
    if (!ws || !st || layout.wsW <= 0) return
    const wsRect = ws.getBoundingClientRect()
    const stRect = st.getBoundingClientRect()
    const contentLeft = stRect.left - wsRect.left + ws.scrollLeft
    const contentTop = stRect.top - wsRect.top + ws.scrollTop
    ws.scrollLeft = contentLeft + a.imgX * scale.value - (a.clientX - wsRect.left)
    ws.scrollTop = contentTop + a.imgY * scale.value - (a.clientY - wsRect.top)
    updateLayout()
  }

  async function applyView(mode: ScreenshotViewMode, zoom?: number, anchor?: { clientX: number; clientY: number }) {
    const ws = opts.workspaceRef.value
    const a = captureAnchor(anchor)
    viewMode.value = mode
    if (mode === 'zoom' && zoom && Number.isFinite(zoom)) {
      viewZoom.value = Math.min(MAX_SCALE, Math.max(MIN_SCALE, zoom))
    }
    await nextTick()
    updateLayout()
    if (!ws) return
    if (mode === 'fit') {
      ws.scrollLeft = 0
      ws.scrollTop = 0
      updateLayout()
      return
    }
    if (a) restoreAnchor(a)
  }

  function updateView(mode: ScreenshotViewMode, zoom?: number) {
    void applyView(mode, zoom)
  }

  function zoomStep(dir: 1 | -1, anchor?: { clientX: number; clientY: number }) {
    const current = scale.value
    let next: number
    if (dir > 0) {
      next = ZOOM_STEPS.find((z) => z > current + 1e-3) ?? MAX_SCALE
    } else {
      const below = ZOOM_STEPS.filter((z) => z < current - 1e-3)
      next = below.length ? below[below.length - 1] : MIN_SCALE
    }
    void applyView('zoom', next, anchor)
  }

  function onWheel(e: WheelEvent) {
    if (!(e.ctrlKey || e.metaKey) || !opts.hasBase.value) return
    e.preventDefault()
    zoomStep(e.deltaY < 0 ? 1 : -1, { clientX: e.clientX, clientY: e.clientY })
  }

  function navigateToImagePoint(x: number, y: number) {
    const ws = opts.workspaceRef.value
    const st = opts.stageRef.value
    if (!ws || !st) return
    const wsRect = ws.getBoundingClientRect()
    const stRect = st.getBoundingClientRect()
    if (stRect.width <= 0 || ws.clientWidth <= 0) return
    const contentLeft = stRect.left - wsRect.left + ws.scrollLeft
    const contentTop = stRect.top - wsRect.top + ws.scrollTop
    ws.scrollLeft = contentLeft + x * scale.value - ws.clientWidth / 2
    ws.scrollTop = contentTop + y * scale.value - ws.clientHeight / 2
    updateLayout()
  }

  function centerView() {
    navigateToImagePoint(opts.imgWidth.value / 2, opts.imgHeight.value / 2)
  }

  function resetView() {
    viewMode.value = 'fit'
    viewZoom.value = 1
    const ws = opts.workspaceRef.value
    if (ws) {
      ws.scrollLeft = 0
      ws.scrollTop = 0
    }
    void nextTick(() => updateLayout())
  }

  let ro: ResizeObserver | null = null
  function onWindowResize() {
    measureWorkspace()
  }

  onMounted(() => {
    measureWorkspace()
    void nextTick(() => {
      measureWorkspace()
      updateLayout()
    })
    if (typeof window !== 'undefined') window.addEventListener('resize', onWindowResize)
    if (typeof ResizeObserver !== 'undefined' && opts.workspaceRef.value) {
      ro = new ResizeObserver(() => measureWorkspace())
      ro.observe(opts.workspaceRef.value)
    }
  })

  onBeforeUnmount(() => {
    if (typeof window !== 'undefined') window.removeEventListener('resize', onWindowResize)
    ro?.disconnect()
    ro = null
  })

  watch([scale, () => opts.imgWidth.value, () => opts.imgHeight.value], async () => {
    await nextTick()
    updateLayout()
  }, { flush: 'post' })

  return {
    viewMode, viewZoom, zoomSteps: ZOOM_STEPS, fitScale, scale, layout, pointer, viewportRect,
    measureWorkspace, updateLayout, onWorkspaceScroll, updatePointer, clearPointer,
    applyView, updateView, zoomStep, centerView, navigateToImagePoint, onWheel, resetView
  }
}
