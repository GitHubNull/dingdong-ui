<template>
  <div class="gce-pane" :class="{ 'gce-pane--split': inSplit }" :style="{ '--gce-gutter-width': `${paneWidth}px` }">
    <CodeEditorGutter
      v-if="showLineNumbers"
      :line-count="visibleLineNumbers.length"
      :line-heights="measuredHeights"
      :line-height="lineHeight"
      :active-line="activeLine"
      :bookmarks="bookmarks"
      :scroll-top="scrollTop"
      :bookmark-icon="bookmarkIcon"
      :bookmark-color="bookmarkColor"
      :visible-line-numbers="visibleLineNumbers"
      :fold-states="foldStates"
      :show-fold-column="showFoldColumn"
      @copy-line="line => emit('copy-line', line)"
      @bookmark-click="(line, event) => emit('bookmark-click', line, event)"
      @bookmark-hover="(line, event) => emit('bookmark-hover', line, event)"
      @bookmark-leave="emit('bookmark-leave')"
      @toggle-fold="line => emit('toggle-fold', line)"
    />
    <div ref="mainRef" class="g-code-editor__main">
      <CodeEditorHighlight
        :code="viewText"
        :language="language"
        :soft-wrap="softWrap"
        :show-invisible="showInvisible"
        :tab-size="tabSize"
        :matches="matches"
        :current-match-index="currentMatchIndex"
        :highlights="highlights"
        :scroll-top="scrollTop"
        :scroll-left="scrollLeft"
        :editor-width="editorWidth"
        :folded-view-lines="foldedViewLines"
      />
      <div v-if="rulerColumn > 0" class="g-code-editor__ruler" :style="rulerStyle" :data-ruler-column="rulerColumn"></div>
      <textarea
        ref="textareaRef"
        class="g-code-editor__textarea"
        :class="{ 'g-code-editor__textarea--wrap': softWrap, 'gce-pane__textarea--locked': locked }"
        :value="taViewText"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :wrap="softWrap ? 'soft' : 'off'"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        autocorrect="off"
        @input="onInput"
        @focus="event => emit('focus', event)"
        @blur="event => emit('blur', event)"
        @keydown="event => emit('keydown', event)"
        @scroll="onPaneScroll"
        @keyup="emit('selection-update')"
        @click="emit('selection-update')"
        @select="emit('selection-update')"
        @contextmenu.prevent="event => emit('contextmenu', event)"
      ></textarea>
    </div>
    <CodeEditorMinimap
      v-if="showMinimap"
      :code="viewText"
      :language="language"
      :scroll-top="scrollTop"
      :scroll-height="contentHeight"
      :client-height="viewportHeight"
      @scroll-to="scrollToMinimap"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon, CodeEditorHighlightRange } from '../../types/form'
import type { SearchMatch } from './search'
import CodeEditorGutter from './CodeEditorGutter.vue'
import CodeEditorHighlight from './CodeEditorHighlight.vue'
import CodeEditorMinimap from './CodeEditorMinimap.vue'
import { toTaText } from './eolCoords'
import { useEditorLayout } from './useEditorLayout'

const props = defineProps<{
  viewText: string
  language: string
  softWrap: boolean
  showInvisible: boolean
  tabSize: number
  matches: SearchMatch[]
  currentMatchIndex: number
  highlights: CodeEditorHighlightRange[]
  showLineNumbers: boolean
  activeLine: number
  bookmarks: CodeEditorBookmark[]
  bookmarkIcon: CodeEditorBookmarkIcon
  bookmarkColor: string
  visibleLineNumbers: number[]
  foldStates?: Record<number, 'open' | 'closed'>
  showFoldColumn?: boolean
  foldedViewLines?: number[]
  placeholder?: string
  disabled: boolean
  readonly: boolean
  showMinimap: boolean
  autoResize: boolean
  fill: boolean
  minHeight: string
  maxHeight?: string
  rulerColumn: number
  lineHeight: number
  fontSize: number
  inSplit?: boolean
  locked?: boolean
}>()

const emit = defineEmits<{
  input: [event: Event]
  keydown: [event: KeyboardEvent]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  scroll: [position: { top: number; left: number }]
  'selection-update': []
  contextmenu: [event: MouseEvent]
  'copy-line': [line: number]
  'bookmark-click': [line: number, event: MouseEvent]
  'bookmark-hover': [line: number, event: Event]
  'bookmark-leave': []
  'toggle-fold': [line: number]
}>()

const textareaRef = ref<HTMLTextAreaElement>()
const mainRef = ref<HTMLElement>()
const lockedAnchor = { top: 0, left: 0 }
// textarea 实际持有的恒为 LF 归一化文本（浏览器自动归一）：绑定值先归一，
// 避免 Vue 重渲染时因 el.value !== CRLF vnode 值而反复重写 value、摧毁选区
const taViewText = computed(() => toTaText(props.viewText))

const layout = useEditorLayout({
  textareaRef,
  mainRef,
  getAutoResize: () => props.autoResize && !props.inSplit,
  getFill: () => props.fill || props.inSplit,
  getMinHeight: () => props.minHeight || '120px',
  getMaxHeight: () => props.maxHeight || '',
  getLineHeight: () => props.lineHeight,
  getFontSize: () => props.fontSize,
  getSoftWrap: () => props.softWrap,
  getRulerColumn: () => props.rulerColumn,
  getLineCount: () => props.visibleLineNumbers.length
})
const { scrollTop, scrollLeft, editorWidth, contentHeight, viewportHeight, measuredHeights, autoResizeTextarea, scheduleLayout, scrollRangeIntoView, rulerStyle } = layout

function onInput(event: Event): void {
  emit('input', event)
}

function onPaneScroll(): void {
  const el = textareaRef.value
  if (!el) return
  if (props.locked) {
    el.scrollTop = lockedAnchor.top
    el.scrollLeft = lockedAnchor.left
    layout.syncScroll()
    return
  }
  layout.handleScroll()
  emit('scroll', { top: el.scrollTop, left: el.scrollLeft })
}

watch(() => props.locked, (locked) => {
  const el = textareaRef.value
  if (locked && el) {
    lockedAnchor.top = el.scrollTop
    lockedAnchor.left = el.scrollLeft
  }
}, { immediate: true })

function scrollToMinimap(nextTop: number): void {
  const el = textareaRef.value
  if (!el || props.locked) return
  const max = Math.max(0, el.scrollHeight - el.clientHeight)
  el.scrollTop = Math.max(0, Math.min(max, nextTop))
  onPaneScroll()
}

function setScroll(top: number, left: number): void {
  const el = textareaRef.value
  if (!el) return
  if (Math.abs(el.scrollTop - top) > 0.5) el.scrollTop = Math.max(0, top)
  if (Math.abs(el.scrollLeft - left) > 0.5) el.scrollLeft = Math.max(0, left)
  layout.handleScroll()
}

function scrollRangeIntoViewView(viewOffset: number): void {
  scrollRangeIntoView(viewOffset)
}

const paneWidth = computed(() => {
  const lastLine = props.visibleLineNumbers[props.visibleLineNumbers.length - 1] || props.visibleLineNumbers.length || 1
  const digits = String(lastLine).length
  const numberSize = Math.max(10, props.fontSize - 2)
  const base = Math.max(26, Math.ceil(digits * numberSize * 0.62) + 14)
  return base + (props.showFoldColumn ? 14 : 0)
})

watch(paneWidth, () => { void nextTick(() => scheduleLayout()) })

defineExpose({
  textareaEl: () => textareaRef.value,
  focus: () => textareaRef.value?.focus(),
  setScroll,
  scrollRangeIntoView: scrollRangeIntoViewView,
  scheduleLayout,
  autoResizeTextarea,
  refreshView: () => {
    const el = textareaRef.value
    if (!el) return
    el.value = taViewText.value
    scheduleLayout()
  }
})
</script>

<style scoped src="./GCodeEditor.styles.css"></style>
<style scoped>
.gce-pane {
  display: flex;
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

.gce-pane--split {
  height: 100%;
}

.gce-pane--split .g-code-editor__textarea {
  height: 100%;
  min-height: 0;
  max-height: none;
}

.gce-pane__textarea--locked {
  overflow: hidden;
}
</style>
