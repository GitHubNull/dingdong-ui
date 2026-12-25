<template>
  <div
    ref="scrollElement"
    class="g-binary-editor__grid-scroll"
    tabindex="0"
    :style="{ '--binary-row-height': `${rowHeight}px`, '--binary-hex-width': bytesPerLine === 16 ? '387px' : '196px', '--binary-ascii-width': bytesPerLine === 16 ? '179px' : '96px' }"
    data-testid="binary-grid"
  >
    <div class="g-binary-editor__grid-table">
      <!-- Sticky 010 Column Header -->
      <div class="g-binary-editor__grid-row g-binary-editor__grid-header">
        <div class="g-binary-editor__addr-col">{{ t('ui.binaryEditor.grid.offset') }}</div>
        <div class="g-binary-editor__hex-col">
          <span
            v-for="col in columnHeaders"
            :key="`h-${col}`"
            class="g-binary-editor__hex-cell"
            :class="hexGroupClass(col)"
          >{{ col.toString(16).padStart(2, '0').toUpperCase() }}</span>
        </div>
        <div class="g-binary-editor__ascii-col">
          <span
            v-for="col in columnHeaders"
            :key="`a-${col}`"
            class="g-binary-editor__ascii-cell"
            :class="asciiGroupClass(col)"
          >{{ col.toString(16).toUpperCase() }}</span>
        </div>
      </div>

      <div v-if="topSpacerHeight > 0" class="g-binary-editor__spacer" :style="{ height: `${topSpacerHeight}px` }"></div>

      <div
        v-for="row in visibleRows"
        :key="row.lineIndex"
        class="g-binary-editor__grid-row"
        :class="{ 'g-binary-editor__grid-row--even': row.lineIndex % 2 === 1 }"
        :data-line-index="row.lineIndex"
      >
        <div
          class="g-binary-editor__addr-col"
          :class="{ 'g-binary-editor__addr-col--bookmarked': row.hasBookmark }"
        >
          <span class="g-binary-editor__addr-text">{{ row.address }}</span>
          <button
            type="button"
            class="g-binary-editor__copy-line"
            :class="{ 'g-binary-editor__copy-line--done': copiedLineOffset === row.offset }"
            :title="t('ui.binaryEditor.grid.copyLine')"
            :aria-label="t('ui.binaryEditor.grid.copyLine')"
            data-testid="binary-copy-line"
            @click.stop="copyLine(row.offset, row.bytes)"
          >
            <DdCheck v-if="copiedLineOffset === row.offset" size="12" />
            <DdCopy v-else size="12" />
          </button>
        </div>

        <div class="g-binary-editor__hex-col" :title="!readonly ? t('ui.binaryEditor.grid.editHint') : undefined">
          <span
            v-for="(byte, col) in row.bytes"
            :key="col"
            class="g-binary-editor__hex-cell"
            :class="[hexGroupClass(col), byteClasses(row.offset + col, byte, 'hex')]"
            :data-offset="row.offset + col"
            data-region="hex"
            :title="highlightLabel(row.offset + col)"
            @pointerdown.left="onCellPointerDown($event, row.offset + col, 'hex')"
            @dblclick.stop="beginInlineEdit(row.offset + col, byte)"
          >
            <input
              v-if="inlineEdit && inlineEdit.offset === row.offset + col"
              ref="inlineInputRef"
              v-model="inlineEdit.text"
              type="text"
              maxlength="2"
              class="g-binary-editor__inline-input"
              data-testid="binary-inline-input"
              @pointerdown.stop
              @dblclick.stop
              @input="sanitizeInlineInput"
              @keydown.enter.prevent="commitInlineEdit(true)"
              @keydown.tab.prevent="commitInlineEdit(true)"
              @keydown.esc.prevent="cancelInlineEdit"
              @blur="commitInlineEdit(false)"
            />
            <template v-else-if="pendingNibble && pendingNibble.offset === row.offset + col">
              {{ pendingNibble.high }}_
            </template>
            <template v-else>
              {{ byte.toString(16).padStart(2, '0').toUpperCase() }}
            </template>
          </span>
        </div>

        <div class="g-binary-editor__ascii-col">
          <span
            v-for="(byte, col) in row.bytes"
            :key="col"
            class="g-binary-editor__ascii-cell"
            :class="[asciiGroupClass(col), byteClasses(row.offset + col, byte, 'ascii')]"
            :data-offset="row.offset + col"
            data-region="ascii"
            :title="highlightLabel(row.offset + col)"
            @pointerdown.left="onCellPointerDown($event, row.offset + col, 'ascii')"
          >{{ byteToPrintableAscii(byte) }}</span>
        </div>
      </div>

      <div v-if="bottomSpacerHeight > 0" class="g-binary-editor__spacer" :style="{ height: `${bottomSpacerHeight}px` }"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdCheck, DdCopy } from '../../icon/ddCompatIcons'
import { computeHexVisibleRange, hexLineScrollTop } from '../hexUtils/hexViewport'
import { byteToPrintableAscii, DEFAULT_ROW_HEIGHT, formatBinaryAddress } from './binaryGridLayout'
import { HIGHLIGHT_CLASS_MAP } from './binaryHighlight'
import { formatBytesAsHex } from './binarySearch'
import type {
  BinaryBookmark,
  BinaryByteRange,
  BinaryDocument,
  BinaryEditRegion,
  BinaryHighlightRange,
  BinarySearchMatch
} from './binaryTypes'

interface Props {
  document: BinaryDocument
  version: number
  bytesPerLine: 8 | 16
  cursor: number
  selection: BinaryByteRange | null
  activeRegion: BinaryEditRegion
  readonly: boolean
  dirtyOffsets: Set<number>
  searchMatches: BinarySearchMatch[]
  currentMatchIndex: number
  bookmarks: BinaryBookmark[]
  highlights: BinaryHighlightRange[]
  pendingNibble: { offset: number; high: string } | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  selectStart: [payload: { offset: number; region: BinaryEditRegion; shiftKey: boolean }]
  selectDrag: [offset: number]
  commitByte: [payload: { offset: number; value: number; advance: boolean }]
  resizeWidth: [width: number]
}>()

const { t } = useI18n()
const rowHeight = DEFAULT_ROW_HEIGHT
const scrollElement = ref<HTMLElement | null>(null)
const scrollTop = ref(0)
const viewportHeight = ref(360)
const inlineEdit = ref<{ offset: number; text: string } | null>(null)
const inlineInputRef = ref<HTMLInputElement[] | HTMLInputElement | null>(null)
const copiedLineOffset = ref<number | null>(null)

let dragging = false
let observer: ResizeObserver | null = null
let scrollFrame = 0
let copyTimer: ReturnType<typeof setTimeout> | undefined

const totalSize = computed(() => {
  void props.version
  return props.document.size()
})

const totalLines = computed(() => (
  totalSize.value > 0 ? Math.ceil(totalSize.value / props.bytesPerLine) : 0
))

const columnHeaders = computed(() => (
  Array.from({ length: props.bytesPerLine }, (_, i) => i)
))

const visibleRange = computed(() => computeHexVisibleRange({
  scrollTop: scrollTop.value,
  viewportHeight: viewportHeight.value,
  rowHeight,
  headerHeight: rowHeight,
  totalLines: totalLines.value,
  overscan: 10
}))

const topSpacerHeight = computed(() => visibleRange.value.start * rowHeight)
const bottomSpacerHeight = computed(() => (
  Math.max(0, totalLines.value - visibleRange.value.end) * rowHeight
))

const bookmarkSet = computed(() => new Set(props.bookmarks.map((b) => b.offset)))

const visibleRows = computed(() => {
  void props.version
  const { start, end } = visibleRange.value
  const cols = props.bytesPerLine
  const total = totalSize.value
  const rows: Array<{
    lineIndex: number
    offset: number
    address: string
    bytes: Uint8Array
    hasBookmark: boolean
  }> = []

  for (let lineIndex = start; lineIndex < end; lineIndex++) {
    const offset = lineIndex * cols
    const bytes = props.document.read(offset, cols)
    let hasBookmark = false
    for (let i = 0; i < bytes.length; i++) {
      if (bookmarkSet.value.has(offset + i)) {
        hasBookmark = true
        break
      }
    }
    rows.push({
      lineIndex,
      offset,
      address: formatBinaryAddress(offset, total),
      bytes,
      hasBookmark
    })
  }
  return rows
})

/** 将可见范围内的匹配与区间高亮索引到 Map，保证渲染 O(1) 查询 */
const matchHighlightMap = computed(() => {
  const map = new Map<number, 'match' | 'current'>()
  if (!props.searchMatches.length) return map
  const minOffset = visibleRange.value.start * props.bytesPerLine
  const maxOffset = visibleRange.value.end * props.bytesPerLine
  props.searchMatches.forEach((m, idx) => {
    const end = m.offset + m.length - 1
    if (end < minOffset || m.offset > maxOffset) return
    const kind = idx === props.currentMatchIndex ? 'current' : 'match'
    const from = Math.max(minOffset, m.offset)
    const to = Math.min(maxOffset, end)
    for (let off = from; off <= to; off++) {
      if (kind === 'current' || !map.has(off)) map.set(off, kind)
    }
  })
  return map
})

const customHighlightMap = computed(() => {
  const map = new Map<number, BinaryHighlightRange>()
  if (!props.highlights.length) return map
  const minOffset = visibleRange.value.start * props.bytesPerLine
  const maxOffset = visibleRange.value.end * props.bytesPerLine
  for (const h of props.highlights) {
    if (h.end < minOffset || h.start > maxOffset) continue
    const from = Math.max(minOffset, h.start)
    const to = Math.min(maxOffset, h.end)
    for (let off = from; off <= to; off++) {
      map.set(off, h)
    }
  }
  return map
})

function hexGroupClass(col: number): string {
  if (props.bytesPerLine === 16 && col === 8) return 'g-binary-editor__hex-cell--group-mid'
  if (col > 0 && col % 4 === 0) return 'g-binary-editor__hex-cell--group-sub'
  return ''
}

function asciiGroupClass(col: number): string {
  return props.bytesPerLine === 16 && col === 8 ? 'g-binary-editor__ascii-cell--group-mid' : ''
}

function highlightLabel(offset: number): string | undefined {
  return customHighlightMap.value.get(offset)?.label
}

function byteClasses(offset: number, byte: number, region: BinaryEditRegion): string[] {
  const classes: string[] = []
  if (byte === 0) classes.push('g-binary-editor__byte--zero')
  else if (byte >= 0x80) classes.push('g-binary-editor__byte--high')

  const custom = customHighlightMap.value.get(offset)
  if (custom) {
    classes.push(HIGHLIGHT_CLASS_MAP[custom.color ?? 'blue'])
  }

  const matchKind = matchHighlightMap.value.get(offset)
  if (matchKind === 'current') classes.push('g-binary-editor__byte--hl-current')
  else if (matchKind === 'match') classes.push('g-binary-editor__byte--hl-match')

  if (props.dirtyOffsets.has(offset)) classes.push('g-binary-editor__byte--dirty')
  if (bookmarkSet.value.has(offset)) classes.push('g-binary-editor__byte--bookmarked')

  const sel = props.selection
  if (sel && offset >= sel.start && offset <= sel.end) {
    classes.push('g-binary-editor__byte--selected')
  }

  if (offset === props.cursor) {
    if (props.pendingNibble && props.pendingNibble.offset === offset && region === 'hex') {
      classes.push('g-binary-editor__byte--nibble')
    } else if (props.activeRegion === region) {
      classes.push('g-binary-editor__byte--cursor')
    } else {
      classes.push('g-binary-editor__byte--cursor-passive')
    }
  }
  return classes
}

function onCellPointerDown(event: PointerEvent, offset: number, region: BinaryEditRegion) {
  if (inlineEdit.value && inlineEdit.value.offset !== offset) {
    commitInlineEdit(false)
  }
  scrollElement.value?.focus({ preventScroll: true })
  emit('selectStart', { offset, region, shiftKey: event.shiftKey })
  dragging = true
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp, { once: true })
}

function onPointerMove(event: PointerEvent) {
  if (!dragging) return
  const el = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-offset]')
  if (!el || !scrollElement.value?.contains(el)) return
  const off = Number(el.dataset.offset)
  if (Number.isFinite(off)) emit('selectDrag', off)
}

function onPointerUp() {
  dragging = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
}

async function beginInlineEdit(offset: number, byte: number) {
  if (props.readonly) return
  inlineEdit.value = {
    offset,
    text: byte.toString(16).padStart(2, '0').toUpperCase()
  }
  await nextTick()
  const raw = inlineInputRef.value
  const input = Array.isArray(raw) ? raw[0] : raw
  input?.focus()
  input?.select()
}

function sanitizeInlineInput() {
  if (!inlineEdit.value) return
  inlineEdit.value.text = inlineEdit.value.text.replace(/[^0-9a-f]/gi, '').slice(0, 2).toUpperCase()
}

function commitInlineEdit(advance = false) {
  const edit = inlineEdit.value
  if (!edit) return
  inlineEdit.value = null
  if (/^[0-9a-f]{1,2}$/i.test(edit.text)) {
    emit('commitByte', { offset: edit.offset, value: Number.parseInt(edit.text, 16), advance })
  }
  scrollElement.value?.focus({ preventScroll: true })
}

function cancelInlineEdit() {
  inlineEdit.value = null
  scrollElement.value?.focus({ preventScroll: true })
}

async function copyLine(offset: number, bytes: Uint8Array) {
  try {
    await navigator.clipboard?.writeText(formatBytesAsHex(bytes))
  } catch {
    // 忽略无权限环境
  }
  copiedLineOffset.value = offset
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copiedLineOffset.value = null
  }, 1200)
}

function readViewport() {
  scrollFrame = 0
  const el = scrollElement.value
  if (!el) return
  scrollTop.value = el.scrollTop
  viewportHeight.value = el.clientHeight || 360
  emit('resizeWidth', el.clientWidth)
}

function onScroll() {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(readViewport)
}

function scrollToOffset(offset: number) {
  const el = scrollElement.value
  if (!el || totalLines.value === 0) return
  const lineIndex = Math.floor(Math.max(0, offset) / props.bytesPerLine)
  const targetTop = hexLineScrollTop(lineIndex, rowHeight, rowHeight, el.clientHeight || 360)
  el.scrollTop = targetTop
  readViewport()
}

function ensureOffsetVisible(offset: number) {
  const el = scrollElement.value
  if (!el || totalLines.value === 0) return
  const lineIndex = Math.floor(Math.max(0, offset) / props.bytesPerLine)
  const rowTop = rowHeight + lineIndex * rowHeight
  const rowBottom = rowTop + rowHeight
  const viewTop = el.scrollTop + rowHeight
  const viewBottom = el.scrollTop + (el.clientHeight || 360)
  if (rowTop < viewTop) {
    el.scrollTop = Math.max(0, rowTop - rowHeight)
    readViewport()
  } else if (rowBottom > viewBottom) {
    el.scrollTop = Math.max(0, rowBottom - (el.clientHeight || 360))
    readViewport()
  }
}

function focusGrid() {
  scrollElement.value?.focus({ preventScroll: true })
}

watch(() => props.bytesPerLine, () => nextTick(readViewport))

onMounted(() => {
  const el = scrollElement.value
  if (!el) return
  el.addEventListener('scroll', onScroll, { passive: true })
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(readViewport)
    observer.observe(el)
  }
  readViewport()
})

onBeforeUnmount(() => {
  onPointerUp()
  scrollElement.value?.removeEventListener('scroll', onScroll)
  observer?.disconnect()
  if (scrollFrame) cancelAnimationFrame(scrollFrame)
  clearTimeout(copyTimer)
})

defineExpose({ scrollElement, scrollToOffset, ensureOffsetVisible, focusGrid })
</script>

<style scoped src="./BinaryGrid.styles.css"></style>
