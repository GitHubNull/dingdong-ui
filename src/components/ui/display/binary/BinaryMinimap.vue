<template>
  <div
    ref="rootElement"
    class="g-binary-editor__minimap"
    :class="{ 'g-binary-editor__minimap--seeking': isSeeking }"
    :title="t('ui.binaryEditor.minimap.title')"
    data-testid="binary-minimap"
    @pointerdown="beginSeek"
    @pointermove="moveSeek"
    @pointerup="endSeek"
    @pointercancel="endSeek"
  >
    <canvas ref="canvasElement" class="g-binary-editor__minimap-canvas" aria-hidden="true"></canvas>
    <div class="g-binary-editor__minimap-viewport" :style="viewportStyle"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  calculateMinimapViewport,
  minimapContentHeight,
  sampledLineIndices,
  scrollTopFromMinimapPointer,
  type HexScrollMetrics
} from '../hexUtils/useHexMinimap'
import type { BinaryBookmark, BinaryDocument } from './binaryTypes'

interface Props {
  document: BinaryDocument
  version: number
  bytesPerLine: number
  bookmarks: BinaryBookmark[]
  scrollElement: HTMLElement | null | undefined
}

const props = defineProps<Props>()
const { t } = useI18n()

const rootElement = ref<HTMLElement | null>(null)
const canvasElement = ref<HTMLCanvasElement | null>(null)
const metrics = ref<HexScrollMetrics>({ scrollTop: 0, clientHeight: 0, scrollHeight: 0 })
const trackHeight = ref(0)
const isSeeking = ref(false)

const lineCount = computed(() => {
  void props.version
  const total = props.document.size()
  return total > 0 ? Math.ceil(total / Math.max(1, props.bytesPerLine)) : 0
})

const contentHeight = computed(() => minimapContentHeight(lineCount.value, trackHeight.value))
const viewport = computed(() => (
  calculateMinimapViewport(metrics.value, trackHeight.value, 14, contentHeight.value)
))
const viewportStyle = computed(() => ({
  top: `${viewport.value.top}px`,
  height: `${viewport.value.height}px`
}))

let observer: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null
let attachedElement: HTMLElement | null = null
let animationFrame = 0

function cssColor(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  if (!value) return fallback
  return /^(#|rgb|hsl)/i.test(value) ? value : `rgb(${value})`
}

function updateMetrics() {
  animationFrame = 0
  const element = props.scrollElement
  if (element) {
    metrics.value = {
      scrollTop: element.scrollTop,
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight
    }
  }
  trackHeight.value = rootElement.value?.clientHeight ?? 0
}

function scheduleMetrics() {
  if (animationFrame) return
  animationFrame = requestAnimationFrame(updateMetrics)
}

function draw() {
  const root = rootElement.value
  const canvas = canvasElement.value
  if (!root || !canvas) return
  const width = root.clientWidth
  const height = root.clientHeight
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.round(width * ratio))
  canvas.height = Math.max(1, Math.round(height * ratio))
  if (typeof canvas.getContext !== 'function') return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

  const trackColor = cssColor('--c-slate-50', 'rgb(248 250 252)')
  const zeroColor = cssColor('--c-slate-200', 'rgb(226 232 240)')
  const asciiColor = cssColor('--c-slate-400', 'rgb(148 163 184)')
  const highColor = cssColor('--c-indigo-400', 'rgb(129 140 248)')
  const bookmarkColor = cssColor('--c-amber-500', 'rgb(245 158 11)')

  ctx.fillStyle = trackColor
  ctx.fillRect(0, 0, width, height)

  const lines = lineCount.value
  if (lines <= 0) return

  const contentH = minimapContentHeight(lines, height)
  const indices = sampledLineIndices(lines, contentH)
  const cols = Math.max(1, props.bytesPerLine)
  const drawCols = Math.min(cols, Math.max(1, Math.floor((width - 6) / 3)))

  indices.forEach((lineIdx, row) => {
    const slice = props.document.read(lineIdx * cols, cols)
    if (!slice.length) return
    for (let c = 0; c < drawCols; c++) {
      const byteIdx = Math.min(slice.length - 1, Math.floor((c * slice.length) / drawCols))
      const byte = slice[byteIdx]
      ctx.fillStyle = byte === 0 ? zeroColor : (byte >= 32 && byte <= 126 ? asciiColor : highColor)
      ctx.fillRect(3 + c * 3, row, 2, 1)
    }
  })

  if (props.bookmarks.length > 0 && lines > 0) {
    ctx.fillStyle = bookmarkColor
    for (const bm of props.bookmarks) {
      const lineIdx = Math.floor(bm.offset / cols)
      const y = lines === 1 ? 0 : Math.round((lineIdx / (lines - 1)) * Math.max(0, contentH - 2))
      ctx.fillRect(1, y, width - 2, 2)
    }
  }
}

function refresh() {
  draw()
  scheduleMetrics()
}

function attachScrollElement(element: HTMLElement | null | undefined) {
  attachedElement?.removeEventListener('scroll', scheduleMetrics)
  attachedElement = element ?? null
  element?.addEventListener('scroll', scheduleMetrics, { passive: true })
  nextTick(refresh)
}

function seek(event: PointerEvent) {
  const root = rootElement.value
  const element = props.scrollElement
  if (!root || !element) return
  const pointerY = event.clientY - root.getBoundingClientRect().top
  const content = minimapContentHeight(lineCount.value, root.clientHeight)
  element.scrollTop = scrollTopFromMinimapPointer(pointerY, root.clientHeight, metrics.value, 14, content)
  scheduleMetrics()
}

function beginSeek(event: PointerEvent) {
  if (event.button !== 0) return
  isSeeking.value = true
  rootElement.value?.setPointerCapture?.(event.pointerId)
  seek(event)
  event.preventDefault()
}

function moveSeek(event: PointerEvent) {
  if (isSeeking.value) seek(event)
}

function endSeek(event: PointerEvent) {
  isSeeking.value = false
  if (rootElement.value?.hasPointerCapture?.(event.pointerId)) {
    rootElement.value.releasePointerCapture(event.pointerId)
  }
}

watch([() => props.version, () => props.bytesPerLine, () => props.bookmarks.length], () => nextTick(refresh))
watch(() => props.scrollElement, attachScrollElement)

onMounted(() => {
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(refresh)
    if (rootElement.value) observer.observe(rootElement.value)
  }
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    themeObserver = new MutationObserver(() => nextTick(refresh))
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme']
    })
  }
  attachScrollElement(props.scrollElement)
  refresh()
})

onBeforeUnmount(() => {
  attachedElement?.removeEventListener('scroll', scheduleMetrics)
  observer?.disconnect()
  themeObserver?.disconnect()
  if (animationFrame) cancelAnimationFrame(animationFrame)
})
</script>

<style scoped>
.g-binary-editor__minimap {
  position: relative;
  width: 56px;
  flex: 0 0 56px;
  overflow: hidden;
  background: rgb(var(--c-slate-50, 248 250 252));
  border-left: 1px solid rgb(var(--c-slate-200, 226 232 240));
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.g-binary-editor__minimap--seeking {
  cursor: grabbing;
}

.g-binary-editor__minimap-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.g-binary-editor__minimap-viewport {
  position: absolute;
  left: 2px;
  right: 2px;
  min-height: 2px;
  background: rgb(var(--c-blue-500, 59 130 246) / 18%);
  border: 1px solid rgb(var(--c-blue-500, 59 130 246));
  border-radius: 2px;
  box-sizing: border-box;
  pointer-events: none;
}
</style>
