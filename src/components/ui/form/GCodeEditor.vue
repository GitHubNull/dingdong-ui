<template>
  <div
    ref="rootRef"
    class="g-code-editor"
    :class="{
      'g-code-editor--dark': theme === 'dark',
      'g-code-editor--fill': fill,
      'g-code-editor--disabled': disabled,
      'g-code-editor--readonly': readonly
    }"
    :style="[densityStyle, rootVars]"
    :data-density="density"
  >
    <CodeEditorToolbar
      v-if="showToolbar"
      :can-undo="canUndo" :can-redo="canRedo" :show-undo-redo="showUndoRedo"
      :disabled="disabled" :readonly="readonly" :search-open="searchOpen"
      :soft-wrap="stateSoftWrap" :show-invisible="stateShowInvisible" :ruler-column="stateRulerColumn"
      :font-size="stateFontSize" :line-height="stateLineHeight" :font-family="stateFontFamily"
      :tab-size="stateTabSize" :min-font-size="minFontSize" :max-font-size="maxFontSize"
      :shortcut-labels="shortcutLabels"
      @undo="undo" @redo="redo" @copy-all="clipboard.copyAll" @paste="clipboard.pasteFromClipboard"
      @import="io.triggerImport" @export="io.exportCode" @toggle-search="toggleSearchPanel"
      @toggle-wrap="setSoftWrap(!stateSoftWrap)" @toggle-invisible="setShowInvisible(!stateShowInvisible)"
      @update:font-size="setFontSize($event)" @update:line-height="setLineHeight($event)"
      @update:font-family="setFontFamily($event)" @update:tab-size="setTabSize($event)"
      @update:ruler-column="setRulerColumn($event)"
    />

    <div class="g-code-editor__body" @wheel="handleWheel">
      <CodeEditorGutter
        v-if="showLineNumbers"
        :line-count="lineCount" :line-heights="measuredHeights" :line-height="stateLineHeight"
        :active-line="activeLine" :bookmarks="bookmarks.localBookmarks.value" :scroll-top="scrollTop"
        :bookmark-icon="resolvedBookmarkIcon" :bookmark-color="resolvedBookmarkColor"
        @copy-line="clipboard.copyLine" @bookmark-click="handleBookmarkClick"
        @bookmark-hover="onBookmarkHover" @bookmark-leave="onBookmarkLeave"
      />
      <div ref="mainRef" class="g-code-editor__main">
        <CodeEditorHighlight
          :code="value" :language="language" :soft-wrap="stateSoftWrap" :show-invisible="stateShowInvisible"
          :tab-size="stateTabSize" :matches="searchOpen ? searchMatches : []" :current-match-index="searchOpen ? searchCurrentIndex : -1"
          :highlights="highlights.localHighlights.value"
          :scroll-top="scrollTop" :scroll-left="scrollLeft" :editor-width="editorWidth"
        />
        <div v-if="stateRulerColumn > 0" class="g-code-editor__ruler" :style="rulerStyle" :data-ruler-column="stateRulerColumn"></div>
        <textarea
          ref="textareaRef"
          class="g-code-editor__textarea"
          :class="{ 'g-code-editor__textarea--wrap': stateSoftWrap }"
          :value="value" :placeholder="placeholder" :disabled="disabled" :readonly="readonly"
          :wrap="stateSoftWrap ? 'soft' : 'off'"
          spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"
          @input="handleInput" @focus="handleFocus" @blur="handleBlur" @keydown="handleKeydown"
          @scroll="handleScroll" @keyup="updateActiveLine" @click="updateActiveLine"
          @select="updateActiveLine" @contextmenu.prevent="menu.openContextMenu"
        ></textarea>
      </div>
      <CodeEditorMinimap
        v-if="showMinimap"
        :code="value" :language="language" :scroll-top="scrollTop"
        :scroll-height="contentHeight" :client-height="viewportHeight"
        @scroll-to="scrollToMinimap"
      />
    </div>

    <CodeEditorSearchPanel
      v-if="searchOpen"
      ref="searchPanelRef"
      :query="searchQuery" :replacement="searchReplacement" :case-sensitive="searchCaseSensitive"
      :whole-word="searchWholeWord" :regex="searchRegex" :in-selection="searchInSelection"
      :collapsed="searchCollapsed" :pinned="searchPinned" :auto-hide="searchAutoHide"
      :navigation="searchNavigation" :match-count="searchMatchCount" :current-index="searchCurrentIndex"
      :regex-error="searchRegexError" :selection-required="searchSelectionRequired"
      :readonly="readonly" :disabled="disabled"
      @update:query="searchQuery = $event" @update:replacement="searchReplacement = $event"
      @update:case-sensitive="searchCaseSensitive = $event" @update:whole-word="searchWholeWord = $event"
      @update:regex="searchRegex = $event" @toggle-in-selection="setInSelection(!searchInSelection)"
      @next="searchNext" @prev="searchPrev" @replace="searchReplace" @replace-all="searchReplaceAll"
      @update:collapsed="searchCollapsed = $event" @update:pinned="searchPinned = $event"
      @close="closeSearchPanel"
    />

    <CodeEditorContextMenu
      v-if="menu.menuOpen.value"
      :x="menu.menuX.value" :y="menu.menuY.value" :items="menu.menuItems.value"
      :context="menu.menuContext.value" :api="menu.menuApi" @close="menu.closeContextMenu"
    />
    <CodeEditorQrDialog v-if="menu.qrTarget.value !== null" :text="menu.qrTarget.value" @close="menu.closeQr" />
    <CodeEditorBookmarkNote
      v-if="bookmarks.bookmarkEditor.value"
      :line="bookmarks.bookmarkEditor.value.line" :note="bookmarks.bookmarkEditor.value.note"
      :has-bookmark="bookmarks.bookmarkEditor.value.hasBookmark"
      :icon="bookmarks.bookmarkEditor.value.icon" :color="bookmarks.bookmarkEditor.value.color"
      :default-icon="bookmarks.bookmarkEditor.value.defaultIcon"
      :default-color="bookmarks.bookmarkEditor.value.defaultColor"
      :position="bookmarks.bookmarkEditor.value.position"
      @save="handleBookmarkSave" @remove="handleBookmarkRemove" @close="bookmarks.close"
    />
    <CodeEditorBookmarkTooltip
      v-if="bookmarkHover"
      :line="bookmarkHover.line" :note="bookmarkHover.note" :icon="bookmarkHover.icon"
      :color="bookmarkHover.color" :position="bookmarkHover.position"
    />
    <input
      ref="fileInputRef" class="g-code-editor__file" type="file"
      accept=".txt,.json,.js,.ts,.css,.html,.vue,.go,.py,.xml" @change="io.onFileChange"
    />
    <div v-if="notice" class="g-code-editor__notice" role="status">{{ notice }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDensity } from '../../../composables/useDensity'
import type { CodeEditorBookmarkIcon, CodeEditorProps } from '../types/form'
import CodeEditorBookmarkNote from './codeEditor/CodeEditorBookmarkNote.vue'
import CodeEditorBookmarkTooltip from './codeEditor/CodeEditorBookmarkTooltip.vue'
import CodeEditorContextMenu from './codeEditor/CodeEditorContextMenu.vue'
import CodeEditorGutter from './codeEditor/CodeEditorGutter.vue'
import CodeEditorHighlight from './codeEditor/CodeEditorHighlight.vue'
import CodeEditorMinimap from './codeEditor/CodeEditorMinimap.vue'
import CodeEditorQrDialog from './codeEditor/CodeEditorQrDialog.vue'
import CodeEditorSearchPanel from './codeEditor/CodeEditorSearchPanel.vue'
import CodeEditorToolbar from './codeEditor/CodeEditorToolbar.vue'
import {
  DEFAULT_BOOKMARK_COLOR,
  DEFAULT_BOOKMARK_ICON,
  normalizeBookmarkIcon
} from './codeEditor/bookmarkPresets'
import { deleteLines, moveLines } from './codeEditor/lineOps'
import { formatShortcut, resolveShortcuts } from './codeEditor/shortcuts'
import { useEditorBookmarkHover } from './codeEditor/useEditorBookmarkHover'
import { useEditorBookmarks } from './codeEditor/useEditorBookmarks'
import { useEditorClipboard } from './codeEditor/useEditorClipboard'
import { useEditorDocument } from './codeEditor/useEditorDocument'
import { useEditorHighlights } from './codeEditor/useEditorHighlights'
import { useEditorIO } from './codeEditor/useEditorIO'
import { useEditorKeyboard } from './codeEditor/useEditorKeyboard'
import { useEditorLayout } from './codeEditor/useEditorLayout'
import { useEditorMenu } from './codeEditor/useEditorMenu'
import { useEditorSearch } from './codeEditor/useEditorSearch'
import { useEditorSettings } from './codeEditor/useEditorSettings'

const props = withDefaults(defineProps<CodeEditorProps>(), {
  language: 'text', theme: 'light', showLineNumbers: true, lineHeight: 20, fontSize: 14, tabSize: 2,
  placeholder: undefined, disabled: false, readonly: false, autoResize: true, fill: false,
  minHeight: '120px', maxHeight: undefined, showToolbar: true, softWrap: false, showInvisible: false,
  rulerColumn: 0, fontFamily: "'JetBrains Mono', Monaco, Consolas, monospace", minFontSize: 10, maxFontSize: 32,
  showUndoRedo: true, shortcuts: undefined, searchAutoHide: false, searchNavigation: 'vertical',
  contextMenu: undefined, contextMenuExtra: undefined, bookmarks: undefined, bookmarkIcon: 'flag',
  bookmarkColor: undefined, showMinimap: true, exportFileName: 'code'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  'line-change': [line: number]
  'update:fontSize': [value: number]
  'update:lineHeight': [value: number]
  'update:fontFamily': [value: string]
  'update:tabSize': [value: number]
  'update:softWrap': [value: boolean]
  'update:showInvisible': [value: boolean]
  'update:rulerColumn': [value: number]
  'update:bookmarks': [value: import('../types/form').CodeEditorBookmark[]]
  'update:highlights': [value: import('../types/form').CodeEditorHighlightRange[]]
  copy: [text: string]
  import: [payload: { name: string; content: string }]
  export: [payload: { name: string; content: string }]
  error: [message: string]
}>()

const { t } = useI18n()
const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-code-editor')

const rootRef = ref<HTMLElement>()
const mainRef = ref<HTMLElement>()
const textareaRef = ref<HTMLTextAreaElement>()
const searchPanelRef = ref<InstanceType<typeof CodeEditorSearchPanel>>()
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined

const canEdit = (): boolean => !props.disabled && !props.readonly
const focusTextarea = (): void => textareaRef.value?.focus()

const doc = useEditorDocument({
  textareaRef,
  initialValue: props.modelValue ?? '',
  canEdit,
  emitValue: nextValue => emit('update:modelValue', nextValue),
  emitLineChange: line => emit('line-change', line),
  scheduleLayout: () => layout.scheduleLayout()
})
const { value, activeLine, lineCount, canUndo, canRedo, getSelectionInfo, updateActiveLine, applyEdit, recordTyping, undo, redo, syncExternal } = doc

const settings = useEditorSettings(
  {
    fontSize: () => props.fontSize,
    lineHeight: () => props.lineHeight,
    fontFamily: () => props.fontFamily,
    tabSize: () => props.tabSize,
    softWrap: () => props.softWrap,
    showInvisible: () => props.showInvisible,
    rulerColumn: () => props.rulerColumn,
    minFontSize: () => props.minFontSize,
    maxFontSize: () => props.maxFontSize
  },
  (event, payload) => { (emit as unknown as (event: string, payload: number | string | boolean) => void)(event, payload) }
)
const {
  fontSize: stateFontSize, lineHeight: stateLineHeight, fontFamily: stateFontFamily, tabSize: stateTabSize,
  softWrap: stateSoftWrap, showInvisible: stateShowInvisible, rulerColumn: stateRulerColumn,
  setFontSize, setLineHeight, zoomIn, zoomOut, setFontFamily, setTabSize, setSoftWrap, setShowInvisible, setRulerColumn
} = settings

const layout = useEditorLayout({
  textareaRef,
  mainRef,
  getAutoResize: () => props.autoResize,
  getFill: () => props.fill,
  getMinHeight: () => props.minHeight || '120px',
  getMaxHeight: () => props.maxHeight || '',
  getLineHeight: () => stateLineHeight.value,
  getFontSize: () => stateFontSize.value,
  getSoftWrap: () => stateSoftWrap.value,
  getRulerColumn: () => stateRulerColumn.value,
  getLineCount: () => lineCount.value
})
const { scrollTop, scrollLeft, editorWidth, contentHeight, viewportHeight, measuredHeights, autoResizeTextarea, handleScroll: handleScrollRaw, scheduleLayout, scrollRangeIntoView, rulerStyle } = layout

const reportError = (message: string): void => {
  notice.value = message
  emit('error', message)
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 2600)
}

const clipboard = useEditorClipboard({
  value: () => value.value,
  getSelectionInfo,
  applyEdit,
  canEdit,
  focusTextarea,
  selectAllTextarea: () => {
    const el = textareaRef.value
    if (!el) return
    el.focus()
    el.select()
    updateActiveLine()
  },
  emitCopy: text => emit('copy', text),
  reportError,
  transformErrorMessage: () => t('ui.codeEditor.transformError'),
  clipboardErrorMessage: () => t('ui.codeEditor.clipboardError')
})

const resolvedBookmarkIcon = computed<CodeEditorBookmarkIcon>(() => normalizeBookmarkIcon(props.bookmarkIcon || DEFAULT_BOOKMARK_ICON))
const resolvedBookmarkColor = computed(() => props.bookmarkColor || DEFAULT_BOOKMARK_COLOR)

const highlights = useEditorHighlights({
  propsHighlights: () => props.highlights,
  emitHighlights: list => emit('update:highlights', list)
})

const bookmarks = useEditorBookmarks({
  propsBookmarks: () => props.bookmarks,
  emitBookmarks: list => emit('update:bookmarks', list),
  rootRef,
  getDefaultIcon: () => resolvedBookmarkIcon.value,
  getDefaultColor: () => resolvedBookmarkColor.value
})

const io = useEditorIO({
  value: () => value.value,
  language: () => props.language,
  exportFileName: () => props.exportFileName || 'code',
  canEdit,
  applyEdit,
  focusTextarea,
  emitImport: payload => emit('import', payload),
  emitExport: payload => emit('export', payload),
  reportError,
  importErrorMessage: () => t('ui.codeEditor.importError')
})
const { fileInputRef } = io

const search = useEditorSearch({
  value,
  getSelection: () => { const info = getSelectionInfo(); return { start: info.start, end: info.end } },
  selectRange: (start, end, shouldScroll) => {
    const el = textareaRef.value
    if (!el) return
    el.setSelectionRange(start, end)
    if (shouldScroll) scrollRangeIntoView(start)
    updateActiveLine()
  },
  applyEdit: (nextValue, start, end) => applyEdit(nextValue, start, end, 'edit')
})
const {
  open: searchOpen, collapsed: searchCollapsed, pinned: searchPinned, query: searchQuery,
  replacement: searchReplacement, caseSensitive: searchCaseSensitive, wholeWord: searchWholeWord,
  regex: searchRegex, inSelection: searchInSelection, currentIndex: searchCurrentIndex,
  matches: searchMatches, matchCount: searchMatchCount, regexError: searchRegexError,
  selectionRequired: searchSelectionRequired, openPanel: openSearchPanel, closePanel: closeSearchPanel,
  setInSelection, next: searchNext, prev: searchPrev, replaceCurrent: searchReplace, replaceAll: searchReplaceAll
} = search

const openSearchWithFocus = (focus: 'search' | 'replace' = 'search'): void => {
  openSearchPanel()
  void nextTick(() => searchPanelRef.value?.focusInput(focus))
}

const toggleSearchPanel = (): void => {
  if (searchOpen.value) closeSearchPanel()
  else openSearchWithFocus('search')
}

const shortcutSpecs = computed(() => resolveShortcuts(props.shortcuts))
const shortcutLabels = computed(() => ({
  undo: formatShortcut(shortcutSpecs.value.undo),
  redo: formatShortcut(shortcutSpecs.value.redo),
  search: formatShortcut(shortcutSpecs.value.search),
  replace: formatShortcut(shortcutSpecs.value.replace)
}))

const menu = useEditorMenu({
  value: () => value.value,
  getSelectionInfo,
  applyEdit,
  insertText: text => clipboard.insertText(text),
  copyText: text => clipboard.copyText(text),
  paste: () => { void clipboard.pasteFromClipboard() },
  cut: () => clipboard.cutSelection(),
  selectAll: () => clipboard.selectAll(),
  transformSelection: transform => clipboard.transformSelection(transform),
  undo,
  redo,
  canUndo,
  canRedo,
  isDisabled: () => props.disabled,
  isReadonly: () => props.readonly,
  customMenu: () => props.contextMenu,
  extraMenu: () => props.contextMenuExtra,
  shortcutLabels: () => shortcutLabels.value,
  highlightSelection: color => { const info = getSelectionInfo(); if (info.text) highlights.addSelectionHighlight(info.start, info.end, color) },
  removeHighlight: () => { const info = getSelectionInfo(); highlights.removeInRange(info.start, info.end) },
  hasHighlight: () => { const info = getSelectionInfo(); return highlights.hasHighlightAt(info.start, info.end) },
  t: key => t(key),
  focusTextarea
})

function moveCurrentLine(direction: -1 | 1): void {
  if (!canEdit()) return
  const info = getSelectionInfo()
  const result = moveLines(value.value, info.start, info.end, direction)
  if (!result) return
  applyEdit(result.value, result.selectionStart, result.selectionEnd, 'edit')
}

function deleteCurrentLine(): void {
  if (!canEdit()) return
  const info = getSelectionInfo()
  const result = deleteLines(value.value, info.start, info.end)
  if (!result) return
  applyEdit(result.value, result.selectionStart, result.selectionEnd, 'edit')
}

const { handleKeydown, handleWheel } = useEditorKeyboard({
  textareaRef,
  value: () => value.value,
  applyEdit,
  undo,
  redo,
  openSearch: openSearchWithFocus,
  moveLineUp: () => moveCurrentLine(-1),
  moveLineDown: () => moveCurrentLine(1),
  deleteLine: deleteCurrentLine,
  zoomIn,
  zoomOut,
  getTabSize: () => stateTabSize.value,
  isDisabled: () => props.disabled,
  isReadonly: () => props.readonly,
  shortcutSpecs
})

const gutterWidth = computed(() => {
  const digits = String(lineCount.value).length
  const numberSize = Math.max(10, stateFontSize.value - 2)
  return Math.max(26, Math.ceil(digits * numberSize * 0.62) + 14)
})

const rootVars = computed<Record<string, string>>(() => ({
  '--gce-font-size': `${stateFontSize.value}px`,
  '--gce-line-height': `${stateLineHeight.value}px`,
  '--gce-font-family': stateFontFamily.value,
  '--gce-tab-size': String(stateTabSize.value),
  '--gce-gutter-font-size': `${Math.max(10, stateFontSize.value - 2)}px`,
  '--gce-gutter-width': `${gutterWidth.value}px`,
  '--gce-min-height': props.minHeight || '120px',
  '--gce-max-height': props.maxHeight || 'none'
}))

function handleInput(event: Event): void {
  if (props.disabled || props.readonly || textareaRef.value?.closest('fieldset[disabled]')) return
  updateActiveLine()
  const target = event.target as HTMLTextAreaElement
  const nextValue = target.value
  const start = Math.min(target.selectionStart ?? nextValue.length, nextValue.length)
  const end = Math.min(target.selectionEnd ?? start, nextValue.length)
  recordTyping(nextValue, start, end)
}

function handleFocus(event: FocusEvent): void {
  emit('focus', event)
}

function handleBlur(event: FocusEvent): void {
  emit('blur', event)
}

function handleScroll(): void {
  handleScrollRaw()
  onBookmarkLeave()
}

function scrollToMinimap(nextTop: number): void {
  const el = textareaRef.value
  if (!el) return
  const max = Math.max(0, el.scrollHeight - el.clientHeight)
  el.scrollTop = Math.max(0, Math.min(max, nextTop))
  handleScrollRaw()
}

const { hover: bookmarkHover, show: onBookmarkHover, hide: onBookmarkLeave } = useEditorBookmarkHover({
  getBookmarks: () => bookmarks.localBookmarks.value,
  getDefaultIcon: () => resolvedBookmarkIcon.value,
  getDefaultColor: () => resolvedBookmarkColor.value,
  rootRef
})

function handleBookmarkClick(line: number, event: MouseEvent): void {
  onBookmarkLeave()
  bookmarks.onBookmarkClick(line, event)
}

function handleBookmarkSave(payload: { note: string; icon?: CodeEditorBookmarkIcon; color?: string }): void {
  onBookmarkLeave()
  bookmarks.saveNote(payload)
}

function handleBookmarkRemove(): void {
  onBookmarkLeave()
  bookmarks.remove()
}

watch(() => props.modelValue, nextValue => {
  syncExternal(nextValue ?? '')
})

watch(() => [props.modelValue, props.autoResize, props.minHeight, props.maxHeight, props.lineHeight, props.fontSize], () => {
  void nextTick(() => {
    autoResizeTextarea()
    updateActiveLine()
  })
})

watch(value, (next, previous) => highlights.applyTextChange(previous, next), { flush: 'sync' })

watch(
  [value, () => props.language, stateFontSize, stateLineHeight, stateFontFamily, stateTabSize, stateSoftWrap, stateShowInvisible, () => props.showLineNumbers],
  scheduleLayout
)

onBeforeUnmount(() => {
  if (noticeTimer) clearTimeout(noticeTimer)
})

defineExpose({ focus: focusTextarea, undo, redo, openSearch: () => openSearchWithFocus('search') })
</script>

<style scoped src="./codeEditor/GCodeEditor.styles.css"></style>
