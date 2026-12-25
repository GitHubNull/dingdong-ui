<template>
  <div
    class="g-http-view g-http-hex-view"
    :style="viewStyle"
    data-testid="g-http-hex-view"
  >
    <div ref="contentElement" class="g-http-hex-view__scroll">
      <div class="g-http-hex-view__table" :style="gridStyle">
        <div class="g-http-hex-view__row g-http-hex-view__header">
          <div v-if="showLineNumbers" class="g-http-hex-view__offset g-http-hex-view__offset--header"></div>
          <div class="g-http-hex-view__hex-title">
            <template v-if="hexColumns.length">
              <span
                v-for="column in hexColumns"
                :key="column.label"
                class="g-http-hex-view__column-label"
                :style="{ left: `${column.left}px` }"
              >{{ column.label }}</span>
            </template>
          </div>
          <div class="g-http-hex-view__ascii-title">
            <template v-if="asciiColumns.length">
              <span
                v-for="column in asciiColumns"
                :key="column.label"
                class="g-http-hex-view__column-label"
                :style="{ left: `${column.left}px` }"
              >{{ column.label }}</span>
            </template>
          </div>
        </div>
        <div v-if="topSpacerHeight > 0" class="g-http-hex-view__spacer" :style="{ height: `${topSpacerHeight}px` }"></div>
        <div v-for="row in renderedLines" :key="row.line.offset" class="g-http-hex-view__row g-http-hex-view__data-row">
          <div v-if="showLineNumbers" class="g-http-hex-view__offset">
            <span class="g-http-hex-view__offset-text">{{ row.line.address }}</span>
            <button
              type="button"
              class="g-http-hex-view__copy"
              :class="{ 'g-http-hex-view__copy--done': copiedOffset === row.line.offset }"
              :title="t('ui.httpViewer.copyLine')"
              :aria-label="t('ui.httpViewer.copyLine')"
              data-testid="hex-copy-line"
              @click.stop="copyHexLine(row.line)"
            >
              <DdCheck v-if="copiedOffset === row.line.offset" size="12" />
              <DdCopy v-else size="12" />
            </button>
          </div>
          <div
            class="g-http-hex-view__cell g-http-hex-view__cell--hex"
            data-byte-region="hex"
            :data-offset="row.line.offset"
            :title="editable ? t('request.viewer.hexEditTitle') : undefined"
            @pointerdown="beginSelection($event)"
            @dblclick.stop="beginByteEdit($event)"
          >
            <span v-if="selectionStyle(row.line, 'hex')" class="g-http-hex-view__selection" :style="selectionStyle(row.line, 'hex')"></span>
            <span v-if="currentByteStyle(row.line, 'hex')" class="g-http-hex-view__current" :style="currentByteStyle(row.line, 'hex')"></span>
            <span class="g-http-hex-view__cell-text" v-html="row.hexHtml"></span>
            <span
              v-if="editingByte && editingByte.lineOffset === row.line.offset"
              class="g-http-hex-view__byte-editor"
              :style="{ left: `${editingByte.left}px`, width: `${editingByte.width}px` }"
              @pointerdown.stop
              @dblclick.stop
            >
              <input
                v-model="editingByte.text"
                class="g-http-hex-view__byte-input"
                maxlength="2"
                autocomplete="off"
                spellcheck="false"
                :title="t('request.viewer.hexInputHint')"
                @input="sanitizeEditingByte"
                @keydown.enter.prevent="commitEditingByte"
                @keydown.tab.prevent="commitEditingByte"
                @keydown.esc.prevent="cancelEditingByte"
              />
            </span>
          </div>
          <div
            class="g-http-hex-view__cell g-http-hex-view__cell--ascii"
            data-byte-region="ascii"
            :data-offset="row.line.offset"
            @pointerdown="beginSelection($event)"
          >
            <span v-if="selectionStyle(row.line, 'ascii')" class="g-http-hex-view__selection" :style="selectionStyle(row.line, 'ascii')"></span>
            <span v-if="currentByteStyle(row.line, 'ascii')" class="g-http-hex-view__current" :style="currentByteStyle(row.line, 'ascii')"></span>
            <span class="g-http-hex-view__cell-text" v-html="row.asciiHtml"></span>
          </div>
        </div>
        <div v-if="bottomSpacerHeight > 0" class="g-http-hex-view__spacer" :style="{ height: `${bottomSpacerHeight}px` }"></div>
      </div>
    </div>
    <HexMinimap :lines="hexModel.lines" :scroll-element="contentElement" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import HexMinimap from './HexMinimap.vue'
import { DdCheck, DdCopy } from '../icon/ddCompatIcons'
import { copyHttpText } from './httpUtils/httpClipboard'
import {
  DEFAULT_HEX_FONT_FAMILY,
  DEFAULT_HEX_FONT_SIZE,
  DEFAULT_HEX_LINE_HEIGHT,
  type HexFontSettings
} from './hexUtils/hexDefaults'
import { buildHexModelFromBytes, HEX_BYTES_PER_LINE, HEX_TEXT_WIDTH, type HexLine } from './hexUtils/useHexDump'
import { hexByteCustomSearch, highlightHexRegion } from './hexUtils/hexSearch'
import { ASCII_HEADER, measureHexColumns, type CellMetric } from './hexUtils/hexMetrics'
import { useHexByteEditor } from './hexUtils/useHexByteEditor'
import { useHexSelection } from './hexUtils/useHexSelection'
import { useHexVirtualRows } from './hexUtils/useHexVirtualRows'
import {
  normalizeSearchOptions,
  useTextSearch,
  type TextSearchOptions,
  type TextSearchResult
} from './hexUtils/useTextSearch'
import { HTTP_VIRTUAL_THRESHOLD } from './httpUtils/httpViewStyle'

interface Props {
  content: string | Uint8Array
  bytes?: Uint8Array | null
  editable?: boolean
  showLineNumbers?: boolean
  fontSettings?: HexFontSettings | null
  searchQuery?: string
  searchOptions?: TextSearchOptions
  lineHeight?: number
  virtualThreshold?: number
}

const { t } = useI18n()

const props = withDefaults(defineProps<Props>(), {
  bytes: null,
  editable: false,
  showLineNumbers: true,
  fontSettings: null,
  searchQuery: '',
  searchOptions: undefined,
  lineHeight: undefined,
  virtualThreshold: HTTP_VIRTUAL_THRESHOLD
})

const emit = defineEmits<{
  'search-results': [payload: { count: number; currentIndex: number }]
  'update:bytes': [bytes: Uint8Array]
}>()

const fontSize = computed(() => props.fontSettings?.size ?? DEFAULT_HEX_FONT_SIZE)
const lineHeightRatio = computed(() => props.fontSettings?.lineHeight ?? DEFAULT_HEX_LINE_HEIGHT)
const rowHeight = computed(() => props.lineHeight ?? fontSize.value * lineHeightRatio.value)
const viewStyle = computed(() => ({
  fontSize: `${fontSize.value}px`,
  fontFamily: props.fontSettings?.family ?? DEFAULT_HEX_FONT_FAMILY,
  '--hex-line-height': String(lineHeightRatio.value),
  '--hex-row-height': `${rowHeight.value}px`
}))

const hexModel = computed(() => {
  const source = props.bytes ?? (props.content instanceof Uint8Array
    ? props.content
    : new TextEncoder().encode(props.content))
  return buildHexModelFromBytes(source)
})
const lines = computed(() => hexModel.value.lines)
const virtualized = computed(() => lines.value.length > props.virtualThreshold)
const gridStyle = computed(() => ({
  '--hex-columns': `${props.showLineNumbers ? `${hexModel.value.addressWidth}ch ` : ''}${HEX_TEXT_WIDTH}ch ${HEX_BYTES_PER_LINE}ch`
}))

const copiedOffset = ref<number | null>(null)
let copyTimer: ReturnType<typeof setTimeout> | undefined

function copyHexLine(line: HexLine): void {
  const text = `${line.address}  ${line.hex}  ${line.ascii}`.trimEnd()
  void copyHttpText(text).then(ok => {
    if (!ok) return
    copiedOffset.value = line.offset
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copiedOffset.value = null }, 1200)
  })
}

onBeforeUnmount(() => { clearTimeout(copyTimer) })

const columnMetrics = ref<CellMetric[]>([])
const asciiMetrics = ref<CellMetric[]>([])
const hexColumns = computed(() => columnMetrics.value.map((metric, column) => ({
  label: column.toString(16).toUpperCase().padStart(2, '0'),
  left: metric.left
})))
const asciiColumns = computed(() => asciiMetrics.value.map((metric, column) => ({
  label: ASCII_HEADER[column],
  left: metric.left
})))

const optionsRef = ref<TextSearchOptions>(normalizeSearchOptions(props.searchOptions))
let scrollToMatchImpl: ((result: TextSearchResult) => void) | null = null
const {
  searchQuery: query,
  searchResults,
  currentMatch,
  contentElement,
  handleSearch,
  findNext,
  findPrevious
} = useTextSearch(() => hexModel.value.searchText, optionsRef, {
  advanceOnEmptyRegexMatch: true,
  customSearch: (search) => hexByteCustomSearch(hexModel.value, search),
  scrollToMatch: (result) => scrollToMatchImpl?.(result)
})

const {
  topSpacerHeight: virtualTopSpacerHeight,
  bottomSpacerHeight: virtualBottomSpacerHeight,
  renderedLines: virtualRenderedLines,
  scrollToMatch,
  scrollToLineIndex,
  readViewport,
  scheduleViewport,
  attachViewport
} = useHexVirtualRows({
  lines,
  rowHeight,
  contentElement,
  searchResults,
  currentMatch
})
scrollToMatchImpl = scrollToMatch

// 小报文直接全量渲染；超过 virtualThreshold 才启用虚拟滚动窗口
const allRenderedLines = computed(() => {
  const results = searchResults.value
  const current = currentMatch.value
  return lines.value.map(line => ({
    line,
    hexHtml: highlightHexRegion(line, 'hex', results, current),
    asciiHtml: highlightHexRegion(line, 'ascii', results, current)
  }))
})
const renderedLines = computed(() => virtualized.value ? virtualRenderedLines.value : allRenderedLines.value)
const topSpacerHeight = computed(() => virtualized.value ? virtualTopSpacerHeight.value : 0)
const bottomSpacerHeight = computed(() => virtualized.value ? virtualBottomSpacerHeight.value : 0)

let triggerByteEdit: ((event: MouseEvent) => void) | null = null
const {
  beginSelection,
  selectionStyle,
  currentByteStyle,
  byteAtPointer,
  resetSelection
} = useHexSelection({
  hexModel,
  columnMetrics,
  asciiMetrics,
  editable: () => props.editable,
  beginByteEdit: (event) => triggerByteEdit?.(event)
})
const {
  editingByte,
  beginByteEdit,
  sanitizeEditingByte,
  cancelEditingByte,
  commitEditingByte,
  resetEditingByte
} = useHexByteEditor({
  editable: () => props.editable,
  bytes: () => hexModel.value.bytes,
  columnMetrics: () => columnMetrics.value,
  contentElement: () => contentElement.value,
  byteAtPointer,
  onUpdate: bytes => emit('update:bytes', bytes)
})
triggerByteEdit = (event) => { void beginByteEdit(event) }

function measureColumns() {
  const metrics = measureHexColumns(contentElement.value)
  if (metrics.columns.length) columnMetrics.value = metrics.columns
  if (metrics.ascii.length) asciiMetrics.value = metrics.ascii
}

function scrollToLine(line: number): void {
  const safeLine = Number.isFinite(line) ? Math.floor(line) : 1
  const rowIndex = Math.max(0, safeLine - 1)
  const maxRow = Math.max(0, lines.value.length - 1)
  scrollToLineIndex(Math.min(maxRow, rowIndex))
}

watch(() => props.searchOptions, options => {
  if (!options) return
  optionsRef.value = normalizeSearchOptions(options)
  if (query.value) handleSearch()
}, { deep: true })
watch(() => props.searchQuery, value => {
  query.value = value ?? ''
  handleSearch()
}, { immediate: true })
watch(hexModel, () => {
  resetSelection()
  resetEditingByte()
  if (query.value) handleSearch()
  nextTick(() => {
    measureColumns()
    readViewport()
  })
})
watch(() => props.fontSettings, () => nextTick(() => {
  measureColumns()
  scheduleViewport()
}), { deep: true })
watch([searchResults, currentMatch], () => {
  emit('search-results', { count: searchResults.value.length, currentIndex: currentMatch.value })
}, { immediate: true })
onMounted(() => {
  attachViewport(contentElement.value)
  nextTick(measureColumns)
  document.fonts?.ready?.then(() => nextTick(measureColumns))
})
defineExpose({ scrollToLine, findNext, findPrevious })
</script>

<style scoped src="./GHttpHexView.styles.css"></style>
