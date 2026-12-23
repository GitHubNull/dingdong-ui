<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { chooseRulerStep } from './rulerUtils'

const props = withDefaults(defineProps<{
  orientation: 'horizontal' | 'vertical'
  length: number
  thickness?: number
  scale: number
  origin: number
  imageSize: number
  pointer?: number | null
  marker?: number | null
}>(), {
  thickness: 18,
  pointer: null,
  marker: null
})

const canvasRef = ref<HTMLCanvasElement | null>(null)
const BG = 'rgb(249 250 251)'
const BORDER = 'rgb(229 231 235)'
const TICK = 'rgb(107 114 128)'
const ACCENT = 'rgb(59 130 246)'

function draw() {
  const canvas = canvasRef.value
  if (!canvas) return
  const len = Math.max(1, props.length)
  const th = Math.max(8, props.thickness)
  const horiz = props.orientation === 'horizontal'
  const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? Math.min(2, window.devicePixelRatio) : 1
  const cw = Math.max(1, Math.round((horiz ? len : th) * dpr))
  const ch = Math.max(1, Math.round((horiz ? th : len) * dpr))
  if (canvas.width !== cw) canvas.width = cw
  if (canvas.height !== ch) canvas.height = ch
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, horiz ? len : th, horiz ? th : len)
  ctx.fillStyle = BORDER
  if (horiz) ctx.fillRect(0, th - 1, len, 1)
  else ctx.fillRect(th - 1, 0, 1, len)

  ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 1
  const s = props.scale > 0 ? props.scale : 1
  const { major, minor } = chooseRulerStep(s)
  const size = Math.max(0, props.imageSize)
  const startVal = Math.max(0, Math.floor(((0 - props.origin) / s) / minor) * minor)
  const endVal = Math.min(size, (len - props.origin) / s)
  for (let v = startVal; v <= endVal + 1e-6; v += minor) {
    const value = Math.round(v * 1e6) / 1e6
    const pos = props.origin + value * s
    if (pos < -1 || pos > len + 1) continue
    const isMajor = Math.abs(value / major - Math.round(value / major)) < 1e-6
    const tickLen = isMajor ? 8 : 4
    ctx.strokeStyle = TICK
    ctx.beginPath()
    if (horiz) {
      ctx.moveTo(pos + 0.5, th)
      ctx.lineTo(pos + 0.5, th - tickLen)
      ctx.stroke()
      if (isMajor) {
        ctx.fillStyle = TICK
        ctx.textAlign = 'left'
        ctx.fillText(String(Math.round(value)), pos + 3, th / 2 - 1)
      }
    } else {
      ctx.moveTo(th, pos + 0.5)
      ctx.lineTo(th - tickLen, pos + 0.5)
      ctx.stroke()
      if (isMajor) {
        ctx.save()
        ctx.translate(th - 9, pos + 3)
        ctx.rotate(-Math.PI / 2)
        ctx.fillStyle = TICK
        ctx.textAlign = 'left'
        ctx.fillText(String(Math.round(value)), 0, 0)
        ctx.restore()
      }
    }
  }

  const drawMarker = (value: number | null | undefined, width: number) => {
    if (value == null || !Number.isFinite(value)) return
    const p = props.origin + value * s
    if (p < 0 || p > len) return
    ctx.strokeStyle = ACCENT
    ctx.lineWidth = width
    ctx.beginPath()
    if (horiz) {
      ctx.moveTo(p, 0)
      ctx.lineTo(p, th)
    } else {
      ctx.moveTo(0, p)
      ctx.lineTo(th, p)
    }
    ctx.stroke()
  }
  if (props.pointer != null && props.pointer >= 0 && props.pointer <= size) drawMarker(props.pointer, 1.5)
  drawMarker(props.marker, 2)
  ctx.restore()
}

onMounted(() => {
  draw()
})

watch(
  [() => props.orientation, () => props.length, () => props.thickness, () => props.scale, () => props.origin, () => props.imageSize, () => props.pointer, () => props.marker],
  () => draw(),
  { flush: 'post' }
)
</script>

<template>
  <canvas
    ref="canvasRef"
    class="g-screenshot-annotator__ruler"
    :style="{
      width: (orientation === 'horizontal' ? Math.max(1, length) : thickness) + 'px',
      height: (orientation === 'horizontal' ? thickness : Math.max(1, length)) + 'px'
    }"
    :data-testid="`shot-ruler-${orientation}`"
  ></canvas>
</template>

<style scoped src="./screenshotChrome.styles.css"></style>
