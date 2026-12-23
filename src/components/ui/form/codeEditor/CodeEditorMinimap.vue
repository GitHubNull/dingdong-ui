<template>
  <div
    class="gce-minimap"
    role="scrollbar"
    :aria-label="t('ui.codeEditor.minimapLabel')"
    :title="t('ui.codeEditor.minimapLabel')"
    :class="{ 'gce-minimap--dragging': dragging, 'gce-minimap--static': !geometry.scrollable }"
    @pointerdown="onPointerDown"
    @mousedown.prevent
  >
    <div class="gce-minimap__track">
      <div ref="contentRef" class="gce-minimap__content" :style="{ height: `${geometry.contentHeight}px` }">
        <svg
          class="gce-minimap__svg"
          :viewBox="`0 0 ${MINIMAP_VIEWBOX_WIDTH} ${geometry.viewBoxHeight}`"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect
            v-for="(bar, index) in baseBars"
            :key="`b${index}`"
            class="gce-minimap__base"
            :x="bar.x"
            :y="bar.y"
            :width="bar.width"
            :height="bar.height"
          />
          <rect
            v-for="(block, index) in tokenBlocks"
            :key="`t${index}`"
            class="gce-minimap__tok"
            :class="`gce-minimap__tok--${block.type}`"
            :x="block.x"
            :y="block.y"
            :width="block.width"
            :height="block.height"
          />
        </svg>
        <div
          v-if="geometry.scrollable"
          class="gce-minimap__viewport"
          :style="{ top: `${geometry.viewportTop}px`, height: `${geometry.viewportHeight}px` }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { tokenize, type TokenType } from './highlight'
import {
  MINIMAP_LINE_UNITS,
  MINIMAP_MAX_COLUMNS,
  MINIMAP_PAD_UNITS,
  MINIMAP_VIEWBOX_WIDTH,
  computeMinimapGeometry,
  minimapScrollTopFromViewportTop
} from './minimapUtils'

interface MinimapBar {
  x: number
  y: number
  width: number
  height: number
}

interface MinimapTokenBlock extends MinimapBar {
  type: TokenType
}

const MAX_TOKEN_RECTS = 4000

const props = defineProps<{
  code: string
  language: string
  scrollTop: number
  scrollHeight: number
  clientHeight: number
}>()

const emit = defineEmits<{ 'scroll-to': [scrollTop: number] }>()
const { t } = useI18n()
const contentRef = ref<HTMLElement>()
const dragging = ref(false)

const lines = computed(() => props.code.split('\n'))
const lineCount = computed(() => Math.max(1, lines.value.length))

const geometry = computed(() => computeMinimapGeometry(
  lineCount.value,
  props.scrollTop,
  props.scrollHeight,
  props.clientHeight,
  props.clientHeight
))

const maxColumns = computed(() => {
  let max = 0
  for (const line of lines.value) {
    if (line.length > max) max = line.length
  }
  return Math.max(20, Math.min(MINIMAP_MAX_COLUMNS, max))
})

const columnWidth = computed(() => (MINIMAP_VIEWBOX_WIDTH - MINIMAP_PAD_UNITS * 2) / maxColumns.value)

const baseBars = computed<MinimapBar[]>(() => {
  const bars: MinimapBar[] = []
  const colWidth = columnWidth.value
  lines.value.forEach((line, index) => {
    const trimmed = line.trim()
    if (!trimmed) return
    let start = line.length - line.trimStart().length
    let end = line.trimEnd().length
    if (start >= maxColumns.value) return
    end = Math.min(end, maxColumns.value)
    start = Math.min(start, end - 1)
    bars.push({
      x: MINIMAP_PAD_UNITS + start * colWidth,
      y: MINIMAP_PAD_UNITS + index * MINIMAP_LINE_UNITS,
      width: Math.max(0.35, (end - start) * colWidth),
      height: MINIMAP_LINE_UNITS - 1.1
    })
  })
  return bars
})

const tokenBlocks = computed<MinimapTokenBlock[]>(() => {
  if (props.code.length > 200000) return []
  const tokensByLine = tokenize(props.code, props.language)
  const blocks: MinimapTokenBlock[] = []
  const colWidth = columnWidth.value
  const maxCols = maxColumns.value
  for (let lineIndex = 0; lineIndex < tokensByLine.length; lineIndex++) {
    const lineTokens = tokensByLine[lineIndex]
    if (!lineTokens) continue
    for (const token of lineTokens) {
      if (token.start >= maxCols) break
      const end = Math.min(token.end, maxCols)
      const width = (end - token.start) * colWidth
      if (width <= 0) continue
      blocks.push({
        x: MINIMAP_PAD_UNITS + token.start * colWidth,
        y: MINIMAP_PAD_UNITS + lineIndex * MINIMAP_LINE_UNITS + 0.2,
        width: Math.max(0.5, width),
        height: MINIMAP_LINE_UNITS - 1.5,
        type: token.type
      })
      if (blocks.length >= MAX_TOKEN_RECTS) return blocks
    }
  }
  return blocks
})

let dragOffset = 0

function pointerContentY(event: PointerEvent): number | null {
  const el = contentRef.value
  if (!el) return null
  const rect = el.getBoundingClientRect()
  if (rect.height <= 0) return null
  return Math.max(0, Math.min(rect.height, event.clientY - rect.top))
}

function applyViewportTop(top: number): void {
  const geo = geometry.value
  if (!geo.scrollable) return
  const maxTop = Math.max(0, geo.contentHeight - geo.viewportHeight)
  const clamped = Math.max(0, Math.min(maxTop, top))
  emit('scroll-to', minimapScrollTopFromViewportTop(clamped, geo.contentHeight, props.scrollHeight, props.clientHeight))
}

function onPointerMove(event: PointerEvent): void {
  if (!dragging.value) return
  event.preventDefault()
  const y = pointerContentY(event)
  if (y === null) return
  applyViewportTop(y - dragOffset)
}

function onPointerUp(): void {
  dragging.value = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
}

function onPointerDown(event: PointerEvent): void {
  if (event.button !== undefined && event.button !== 0) return
  const geo = geometry.value
  if (!geo.scrollable) return
  event.preventDefault()
  const y = pointerContentY(event)
  if (y === null) return
  dragging.value = true
  const insideViewport = y >= geo.viewportTop && y <= geo.viewportTop + geo.viewportHeight
  if (insideViewport) {
    dragOffset = y - geo.viewportTop
  } else {
    dragOffset = geo.viewportHeight / 2
    applyViewportTop(y - dragOffset)
  }
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

onBeforeUnmount(() => {
  onPointerUp()
})
</script>

<style scoped>
.gce-minimap {
  flex: none;
  position: relative;
  width: 62px;
  overflow: hidden;
  border-left: 1px solid var(--gce-border);
  background: var(--gce-surface);
  cursor: pointer;
  user-select: none;
  touch-action: none;
}

.gce-minimap__track {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-start;
  box-sizing: border-box;
  width: 100%;
}

.gce-minimap__content {
  position: relative;
  width: 100%;
}

.gce-minimap__svg {
  display: block;
  width: 100%;
  height: 100%;
}

.gce-minimap__base {
  fill: var(--gce-muted);
  opacity: 0.3;
}

.gce-minimap__tok {
  opacity: 0.85;
}

.gce-minimap__tok--keyword {
  fill: var(--gce-tok-keyword);
}

.gce-minimap__tok--string {
  fill: var(--gce-tok-string);
}

.gce-minimap__tok--number {
  fill: var(--gce-tok-number);
}

.gce-minimap__tok--comment {
  fill: var(--gce-tok-comment);
}

.gce-minimap__tok--tag {
  fill: var(--gce-tok-tag);
}

.gce-minimap__tok--attr {
  fill: var(--gce-tok-attr);
}

.gce-minimap__tok--property {
  fill: var(--gce-tok-property);
}

.gce-minimap__tok--selector {
  fill: var(--gce-tok-selector);
}

.gce-minimap__tok--function {
  fill: var(--gce-tok-function);
}

.gce-minimap__tok--boolean {
  fill: var(--gce-tok-boolean);
}

.gce-minimap__tok--operator,
.gce-minimap__tok--punctuation {
  fill: var(--gce-tok-punctuation);
  opacity: 0.6;
}

.gce-minimap__tok--meta {
  fill: var(--gce-tok-meta);
}

.gce-minimap__tok--variable {
  fill: var(--gce-tok-property);
}

.gce-minimap__tok--regexp {
  fill: var(--gce-tok-number);
}

.gce-minimap__viewport {
  position: absolute;
  left: 0;
  right: 0;
  box-sizing: border-box;
  border-top: 1px solid var(--gce-minimap-viewport-border, rgb(var(--c-blue-500, 59 130 246) / 0.55));
  border-bottom: 1px solid var(--gce-minimap-viewport-border, rgb(var(--c-blue-500, 59 130 246) / 0.55));
  background: var(--gce-minimap-viewport-bg, rgb(var(--c-blue-500, 59 130 246) / 0.12));
  pointer-events: none;
}

.gce-minimap--dragging {
  cursor: grabbing;
}

.gce-minimap--static {
  cursor: default;
}

@media (max-width: 640px) {
  .gce-minimap {
    width: 42px;
  }
}
</style>
