<template>
  <div
    ref="rootElement"
    class="g-http-hex-view__minimap"
    :class="{ 'g-http-hex-view__minimap--seeking': isSeeking }"
    :title="t('request.viewer.minimapTitle')"
    @pointerdown="beginSeek"
    @pointermove="moveSeek"
    @pointerup="endSeek"
    @pointercancel="endSeek"
  >
    <canvas ref="canvasElement" class="g-http-hex-view__minimap-canvas" aria-hidden="true"></canvas>
    <div class="g-http-hex-view__minimap-viewport" :style="viewportStyle"></div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { HexLine } from './hexUtils/useHexDump'
import {
  calculateMinimapViewport,
  minimapContentHeight,
  sampledLineIndices,
  scrollTopFromMinimapPointer,
  type HexScrollMetrics
} from './hexUtils/useHexMinimap'

interface Props {
  lines: HexLine[]
  scrollElement: HTMLElement | null | undefined
}

const { t } = useI18n()

const props = defineProps<Props>()
const rootElement = ref<HTMLElement | null>(null)
const canvasElement = ref<HTMLCanvasElement | null>(null)
const metrics = ref<HexScrollMetrics>({ scrollTop: 0, clientHeight: 0, scrollHeight: 0 })
const trackHeight = ref(0)
const contentHeight = computed(() => minimapContentHeight(props.lines.length, trackHeight.value))
const viewport = computed(() =>
  calculateMinimapViewport(metrics.value, trackHeight.value, 14, contentHeight.value)
)
const viewportStyle = computed(() => ({
  top: `${viewport.value.top}px`,
  height: `${viewport.value.height}px`
}))

let observer: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null
let darkQuery: MediaQueryList | null = null
let attachedElement: HTMLElement | null = null
let observedTable: Element | null = null
let animationFrame = 0
const isSeeking = ref(false)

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

// canvas 不解析 CSS 变量，须从计算样式解析成具体 rgb() 后再绘制
function cssColor(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  if (!value) return fallback
  if (/^(#|rgb|hsl)/i.test(value)) return value
  return `rgb(${value})`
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
  const context = canvas.getContext('2d')
  if (!context) return
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  const trackColor = cssColor('--c-slate-50', 'rgb(248 250 252)')
  const dimColor = cssColor('--c-slate-200', 'rgb(226 232 240)')
  const dotColor = cssColor('--c-slate-400', 'rgb(148 163 184)')
  context.fillStyle = trackColor
  context.fillRect(0, 0, width, height)

  const contentH = minimapContentHeight(props.lines.length, height)
  const indices = sampledLineIndices(props.lines.length, contentH)
  const columnWidth = 3
  const columns = Math.max(1, Math.floor((width - 6) / columnWidth))
  indices.forEach((lineIndex, row) => {
    const line = props.lines[lineIndex]
    for (let column = 0; column < columns; column++) {
      const character = line.ascii[Math.min(line.byteCount - 1,
        Math.floor(column * line.byteCount / columns))]
      context.fillStyle = character === '.' ? dimColor : dotColor
      context.fillRect(3 + column * columnWidth, row, 2, 1)
    }
  })
}

function refresh() {
  draw()
  scheduleMetrics()
}

function attachScrollElement(element: HTMLElement | null | undefined) {
  attachedElement?.removeEventListener('scroll', scheduleMetrics)
  if (observedTable) observer?.unobserve(observedTable)
  attachedElement = element ?? null
  observedTable = element?.firstElementChild ?? null
  element?.addEventListener('scroll', scheduleMetrics, { passive: true })
  if (observedTable) observer?.observe(observedTable)
  nextTick(refresh)
}

function seek(event: PointerEvent) {
  const root = rootElement.value
  const element = props.scrollElement
  if (!root || !element) return
  const pointerY = event.clientY - root.getBoundingClientRect().top
  const content = minimapContentHeight(props.lines.length, root.clientHeight)
  element.scrollTop = scrollTopFromMinimapPointer(pointerY, root.clientHeight, metrics.value, 14, content)
  scheduleMetrics()
}

function beginSeek(event: PointerEvent) {
  if (event.button !== 0) return
  isSeeking.value = true
  rootElement.value?.setPointerCapture(event.pointerId)
  seek(event)
  event.preventDefault()
}

function moveSeek(event: PointerEvent) {
  if (isSeeking.value) seek(event)
}

function endSeek(event: PointerEvent) {
  isSeeking.value = false
  if (rootElement.value?.hasPointerCapture(event.pointerId)) {
    rootElement.value.releasePointerCapture(event.pointerId)
  }
}

function onThemeChange() {
  nextTick(refresh)
}

function observeTheme() {
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    themeObserver = new MutationObserver(onThemeChange)
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme']
    })
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
    if (typeof darkQuery.addEventListener === 'function') {
      darkQuery.addEventListener('change', onThemeChange)
    } else {
      darkQuery.addListener?.(onThemeChange)
    }
  }
}

function stopThemeObserver() {
  themeObserver?.disconnect()
  themeObserver = null
  if (!darkQuery) return
  if (typeof darkQuery.removeEventListener === 'function') {
    darkQuery.removeEventListener('change', onThemeChange)
  } else {
    darkQuery.removeListener?.(onThemeChange)
  }
  darkQuery = null
}

watch(() => props.lines, () => nextTick(refresh))
watch(() => props.scrollElement, attachScrollElement)

onMounted(() => {
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(refresh)
    if (rootElement.value) observer.observe(rootElement.value)
  }
  observeTheme()
  attachScrollElement(props.scrollElement)
  refresh()
})

onBeforeUnmount(() => {
  attachedElement?.removeEventListener('scroll', scheduleMetrics)
  observer?.disconnect()
  stopThemeObserver()
  if (animationFrame) cancelAnimationFrame(animationFrame)
})
</script>

<style scoped>
.g-http-hex-view__minimap {
  position: relative;
  width: 52px;
  flex: 0 0 52px;
  overflow: hidden;
  background: rgb(var(--c-slate-50, 248 250 252));
  border-left: 1px solid rgb(var(--c-slate-200, 226 232 240));
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.g-http-hex-view__minimap--seeking {
  cursor: grabbing;
}

.g-http-hex-view__minimap-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.g-http-hex-view__minimap-viewport {
  position: absolute;
  left: 2px;
  right: 2px;
  min-height: 1px;
  background: rgb(var(--c-blue-500, 59 130 246) / 18%);
  border: 1px solid rgb(var(--c-blue-400, 96 165 250));
  border-radius: 2px;
  box-sizing: border-box;
  pointer-events: none;
}
</style>
