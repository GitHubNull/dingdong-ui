<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { drawShape } from './annotationRender'
import type { ScreenshotShape } from './annotationTypes'

const props = withDefaults(defineProps<{
  width: number
  height: number
  baseCanvas?: HTMLCanvasElement | null
  shapes?: ScreenshotShape[]
  viewport?: { x: number; y: number; w: number; h: number }
}>(), {
  baseCanvas: null,
  shapes: () => [],
  viewport: () => ({ x: 0, y: 0, w: 0, h: 0 })
})

const emit = defineEmits<{
  navigate: [point: { x: number; y: number }]
}>()

const { t } = useI18n()
const MAX_W = 176
const MAX_H = 148
const MIN_W = 48
const MIN_H = 24

const canvasRef = ref<HTMLCanvasElement | null>(null)
const collapsed = ref(false)
const dragging = ref(false)

const box = computed(() => {
  if (props.width <= 0 || props.height <= 0) return { w: 0, h: 0 }
  const fit = Math.min(MAX_W / props.width, MAX_H / props.height)
  return {
    w: Math.min(MAX_W, Math.max(MIN_W, props.width * fit)),
    h: Math.min(MAX_H, Math.max(MIN_H, props.height * fit))
  }
})

function draw() {
  const canvas = canvasRef.value
  if (!canvas || collapsed.value) return
  const { w: dw, h: dh } = box.value
  if (dw <= 0 || dh <= 0) return
  const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? Math.min(2, window.devicePixelRatio) : 1
  const cw = Math.max(1, Math.round(dw * dpr))
  const ch = Math.max(1, Math.round(dh * dpr))
  if (canvas.width !== cw) canvas.width = cw
  if (canvas.height !== ch) canvas.height = ch
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, dw, dh)
  ctx.fillStyle = 'rgb(255 255 255)'
  ctx.fillRect(0, 0, dw, dh)
  const sx = dw / props.width
  const sy = dh / props.height
  if (props.baseCanvas) {
    try { ctx.drawImage(props.baseCanvas, 0, 0, props.width, props.height, 0, 0, dw, dh) } catch { /* ignore */ }
  }
  ctx.save()
  ctx.scale(sx, sy)
  for (const shape of props.shapes) {
    if (shape.type === 'mosaic') {
      ctx.fillStyle = 'rgb(156 163 175)'
      ctx.fillRect(shape.x, shape.y, shape.w, shape.h)
    } else {
      drawShape(ctx, shape, props.baseCanvas ?? null)
    }
  }
  ctx.restore()
  const vp = props.viewport
  if (vp.w > 0 && vp.h > 0) {
    const vx = vp.x * sx
    const vy = vp.y * sy
    const vw = vp.w * sx
    const vh = vp.h * sy
    const x0 = Math.max(0, Math.min(dw - 1, vx))
    const y0 = Math.max(0, Math.min(dh - 1, vy))
    const x1 = Math.max(x0 + 1, Math.min(dw, vx + Math.max(2, vw)))
    const y1 = Math.max(y0 + 1, Math.min(dh, vy + Math.max(2, vh)))
    ctx.fillStyle = 'rgba(59, 130, 246, 0.16)'
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
    ctx.strokeStyle = 'rgb(59 130 246)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(x0 + 0.75, y0 + 0.75, Math.max(1, x1 - x0 - 1.5), Math.max(1, y1 - y0 - 1.5))
  }
  ctx.restore()
}

function pointFromEvent(e: PointerEvent | MouseEvent): { x: number; y: number } | null {
  const c = canvasRef.value
  if (!c || props.width <= 0 || props.height <= 0) return null
  const r = c.getBoundingClientRect()
  const w = r.width || box.value.w || 1
  const h = r.height || box.value.h || 1
  const x = ((e.clientX - r.left) / w) * props.width
  const y = ((e.clientY - r.top) / h) * props.height
  return { x: Math.min(props.width, Math.max(0, x)), y: Math.min(props.height, Math.max(0, y)) }
}

function onWindowMove(e: PointerEvent) {
  if (!dragging.value) return
  const p = pointFromEvent(e)
  if (p) emit('navigate', p)
}

function stopDrag() {
  dragging.value = false
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onWindowMove)
  window.removeEventListener('pointerup', stopDrag)
  window.removeEventListener('pointercancel', stopDrag)
}

function onPointerDown(e: PointerEvent) {
  if (props.width <= 0) return
  e.preventDefault()
  e.stopPropagation()
  const p = pointFromEvent(e)
  if (p) {
    dragging.value = true
    emit('navigate', p)
  }
  try { canvasRef.value?.setPointerCapture?.(e.pointerId) } catch { /* noop */ }
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onWindowMove)
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
  }
}

function toggleCollapsed() {
  collapsed.value = !collapsed.value
  if (!collapsed.value) void nextTick(draw)
}

onMounted(() => {
  draw()
})

onBeforeUnmount(() => {
  stopDrag()
})

watch(
  [() => box.value.w, () => box.value.h, () => props.width, () => props.height, () => props.shapes, () => props.viewport, () => props.baseCanvas, collapsed],
  async () => {
    await nextTick()
    draw()
  },
  { flush: 'post' }
)
</script>

<template>
  <div class="g-screenshot-annotator__minimap" :class="{ 'g-screenshot-annotator__minimap--collapsed': collapsed }" data-testid="shot-minimap" @pointerdown.stop>
    <button
      type="button"
      class="g-screenshot-annotator__minimap-toggle"
      :title="t(collapsed ? 'ui.screenshotAnnotator.minimap.expand' : 'ui.screenshotAnnotator.minimap.collapse')"
      :aria-label="t(collapsed ? 'ui.screenshotAnnotator.minimap.expand' : 'ui.screenshotAnnotator.minimap.collapse')"
      data-testid="shot-minimap-toggle"
      @click.stop="toggleCollapsed"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <rect x="6.5" y="7.5" width="6" height="5" rx="1" />
      </svg>
    </button>
    <canvas
      v-show="!collapsed"
      ref="canvasRef"
      class="g-screenshot-annotator__minimap-canvas"
      :style="{ width: box.w + 'px', height: box.h + 'px' }"
      data-testid="shot-minimap-canvas"
      @pointerdown="onPointerDown"
    ></canvas>
  </div>
</template>

<style scoped src="./screenshotChrome.styles.css"></style>
