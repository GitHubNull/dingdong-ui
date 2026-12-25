<template>
  <div ref="rootRef" class="g-code-editor" :class="{ 'g-code-editor--dark': theme === 'dark', 'g-code-editor--fill': fill, 'g-code-editor--disabled': disabled, 'g-code-editor--readonly': readonly }" :style="[densityStyle, rootVars]" :data-density="density">
    <CodeEditorToolbar
      v-if="showToolbar"
      :can-undo="canUndo" :can-redo="canRedo" :show-undo-redo="showUndoRedo"
      :disabled="disabled" :readonly="readonly" :search-open="searchOpen"
      :soft-wrap="stateSoftWrap" :show-invisible="stateShowInvisible" :ruler-column="stateRulerColumn"
      :font-size="stateFontSize" :line-height="stateLineHeight" :font-family="stateFontFamily"
      :tab-size="stateTabSize" :min-font-size="minFontSize" :max-font-size="maxFontSize"
      :shortcut-labels="shortcutLabels"
      :open-encoding="stateOpenEncoding" :save-encoding="stateSaveEncoding" :split-layout="stateSplitLayout"
      @undo="undo" @redo="redo" @copy-all="clipboard.copyAll" @paste="clipboard.pasteFromClipboard"
      @import="io.triggerImport" @export="io.exportCode" @toggle-search="toggleSearchPanel"
      @toggle-wrap="setSoftWrap(!stateSoftWrap)" @toggle-invisible="setShowInvisible(!stateShowInvisible)"
      @update:font-size="setFontSize($event)" @update:line-height="setLineHeight($event)"
      @update:font-family="setFontFamily($event)" @update:tab-size="setTabSize($event)"
      @update:ruler-column="setRulerColumn($event)" @toggle-split="onToolbarSplit"
      @update:open-encoding="setOpenEncoding($event)" @update:save-encoding="setSaveEncoding($event)"
    />

    <CodeEditorTabBar
      v-if="tabsEnabled"
      :tabs="tabCtl.tabs.value" :active-tab-id="tabCtl.activeTabId.value" :max-tabs="tabCtl.maxLimit.value"
      :disabled="disabled || readonly"
      @select="id => tabCtl.switchTab(id)" @add="() => tabCtl.addTab()" @close="id => tabCtl.closeTab(id)"
      @rename="(id, label) => tabCtl.renameTab(id, label)"
    />

    <div v-if="stateSplitLayout !== 'off'" class="gce-splitbar">
      <button type="button" class="gce-splitbar__btn" :class="{ 'gce-splitbar__btn--active': stateSplitScrollMode === 'linked' }" :aria-pressed="stateSplitScrollMode === 'linked'" data-testid="split-mode-linked" @click="setSplitScrollMode('linked')">{{ t('ui.codeEditor.splitScrollLinked') }}</button>
      <button type="button" class="gce-splitbar__btn" :class="{ 'gce-splitbar__btn--active': stateSplitScrollMode === 'independent' }" :aria-pressed="stateSplitScrollMode === 'independent'" data-testid="split-mode-independent" @click="setSplitScrollMode('independent')">{{ t('ui.codeEditor.splitScrollIndependent') }}</button>
      <button type="button" class="gce-splitbar__btn" :class="{ 'gce-splitbar__btn--active': stateSplitScrollMode === 'locked' }" :aria-pressed="stateSplitScrollMode === 'locked'" data-testid="split-mode-locked" @click="setSplitScrollMode('locked')">{{ t('ui.codeEditor.splitScrollLocked') }}</button>
      <button type="button" class="gce-splitbar__btn gce-splitbar__close" data-testid="split-close-btn" @click="setSplitLayout('off')">×</button>
    </div>

    <div class="g-code-editor__body" @wheel="handleWheel">
      <div ref="viewsRef" class="gce-views" :class="{ 'gce-views--horizontal': stateSplitLayout === 'horizontal', 'gce-views--vertical': stateSplitLayout === 'vertical' }">
        <div v-for="key in renderedPaneKeys" :key="key" class="gce-view-cell" :data-pane-key="key" :style="paneCellStyle(key)">
          <div v-if="stateSplitLayout !== 'off'" class="gce-view-cell__bar">
            <span>{{ paneTitle(key) }}</span>
            <button
              type="button" class="gce-view-cell__lock" :class="{ 'gce-view-cell__lock--active': isPaneLocked(key) }"
              :title="paneLockTitle(key)" :aria-label="paneLockTitle(key)" :aria-pressed="isPaneLocked(key)"
              :data-testid="`split-lock-${key}`" @click="toggleLockPane(key)"
            >
              <component :is="paneLockIcon(key)" size="13" />
            </button>
          </div>
          <CodeEditorPane
            :ref="el => setPaneRef(key, el)"
            :view-text="folding.viewText.value" :language="effectiveLanguage" :soft-wrap="stateSoftWrap"
            :show-invisible="stateShowInvisible" :tab-size="stateTabSize"
            :matches="editorMatches.list" :current-match-index="editorMatches.index"
            :highlights="mappedHighlights" :show-line-numbers="showLineNumbers" :active-line="activeLine"
            :bookmarks="bookmarks.localBookmarks.value" :bookmark-icon="resolvedBookmarkIcon" :bookmark-color="resolvedBookmarkColor"
            :visible-line-numbers="folding.foldModel.value.visibleLineNumbers" :fold-states="folding.foldStates.value"
            :show-fold-column="folding.showFoldColumn.value" :folded-view-lines="folding.foldedViewLines.value"
            :placeholder="placeholder" :disabled="disabled" :readonly="readonly" :show-minimap="showMinimap"
            :auto-resize="autoResize" :fill="fill" :min-height="minHeight || '120px'" :max-height="maxHeight"
            :ruler-column="stateRulerColumn" :line-height="stateLineHeight" :font-size="stateFontSize"
            :in-split="stateSplitLayout !== 'off'" :locked="isPaneLocked(key)"
            @input="event => onPaneInput(key, event)" @keydown="event => onPaneKeydown(key, event)"
            @focus="event => { activePaneKey = key; handleFocus(event) }" @blur="handleBlur"
            @scroll="pos => onPaneScroll(key, pos)" @selection-update="onSelectionUpdate"
            @contextmenu="event => onPaneContextmenu(key, event)" @copy-line="clipboard.copyLine"
            @bookmark-click="handleBookmarkClick" @bookmark-hover="onBookmarkHover" @bookmark-leave="onBookmarkLeave"
            @toggle-fold="line => folding.toggleFoldAtLine(line)"
          />
        </div>
        <div v-if="stateSplitLayout !== 'off'" class="gce-split-divider" :class="{ 'gce-split-divider--dragging': splitDragging }" role="separator" tabindex="0" :aria-orientation="stateSplitLayout === 'horizontal' ? 'vertical' : 'horizontal'" :aria-valuenow="Math.round(splitRatio * 100)" :title="t('ui.codeEditor.splitResizeTip')" data-testid="split-divider" @mousedown="startSplitDrag" @dblclick="resetSplitRatio" @keydown="onSplitDividerKeydown" />
      </div>
    </div>

    <CodeEditorSearchPanel
      v-if="searchOpen"
      ref="searchPanelRef"
      :query="searchQuery" :replacement="searchReplacement" :case-sensitive="searchCaseSensitive"
      :whole-word="searchWholeWord" :regex="searchRegex" :in-selection="searchInSelection"
      :collapsed="searchCollapsed" :pinned="searchPinned" :auto-hide="searchAutoHide"
      :navigation="searchNavigation"
      :match-count="globalSearch.isActive.value ? globalSearch.matchCount.value : searchMatchCount"
      :current-index="globalSearch.isActive.value ? globalSearch.currentIndex.value : searchCurrentIndex"
      :regex-error="searchRegexError" :selection-required="globalSearch.isActive.value ? false : searchSelectionRequired"
      :readonly="readonly" :disabled="disabled" :multi-tab="tabsEnabled" :all-tabs="globalSearch.allTabs.value"
      @update:query="searchQuery = $event" @update:replacement="searchReplacement = $event"
      @update:case-sensitive="searchCaseSensitive = $event" @update:whole-word="searchWholeWord = $event"
      @update:regex="searchRegex = $event" @toggle-in-selection="setInSelection(!searchInSelection)"
      @next="onSearchNext" @prev="onSearchPrev" @replace="onSearchReplace" @replace-all="onSearchReplaceAll"
      @update:collapsed="searchCollapsed = $event" @update:pinned="searchPinned = $event"
      @update:all-tabs="onUpdateAllTabs" @close="closeSearch"
    >
      <CodeEditorGlobalResults
        v-if="globalSearch.isActive.value" :matches="globalSearch.matches.value"
        :active-index="globalSearch.currentIndex.value" @select="globalSearch.selectMatch"
      />
    </CodeEditorSearchPanel>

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
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import { useDensity } from '../../../composables/useDensity'
import type {
  CodeEditorBookmark, CodeEditorBookmarkIcon, CodeEditorFileEncoding, CodeEditorHighlightRange,
  CodeEditorOpenEncoding, CodeEditorProps, CodeEditorSplitLayout, CodeEditorSplitScrollMode, CodeEditorTab
} from '../types/form'
import { DdLock, DdUnlock } from '../icon/ddCompatIcons'
import CodeEditorBookmarkNote from './codeEditor/CodeEditorBookmarkNote.vue'
import CodeEditorBookmarkTooltip from './codeEditor/CodeEditorBookmarkTooltip.vue'
import CodeEditorContextMenu from './codeEditor/CodeEditorContextMenu.vue'
import CodeEditorGlobalResults from './codeEditor/CodeEditorGlobalResults.vue'
import CodeEditorPane from './codeEditor/CodeEditorPane.vue'
import CodeEditorQrDialog from './codeEditor/CodeEditorQrDialog.vue'
import CodeEditorSearchPanel from './codeEditor/CodeEditorSearchPanel.vue'
import CodeEditorTabBar from './codeEditor/CodeEditorTabBar.vue'
import CodeEditorToolbar from './codeEditor/CodeEditorToolbar.vue'
import { DEFAULT_BOOKMARK_COLOR, DEFAULT_BOOKMARK_ICON, normalizeBookmarkIcon } from './codeEditor/bookmarkPresets'
import { applyFoldedViewEdit, type FoldModel } from './codeEditor/foldModel'
import { applyTaViewEdit, crPositions, taToViewOffset, toTaText, viewToTaOffset } from './codeEditor/eolCoords'
import { formatShortcut, resolveShortcuts } from './codeEditor/shortcuts'
import { useCodeEditorCommands } from './codeEditor/useCodeEditorCommands'
import { useCodeEditorFolding } from './codeEditor/useCodeEditorFolding'
import { useCodeEditorSplitResize } from './codeEditor/useCodeEditorSplitResize'
import { useCodeEditorSearchBridge } from './codeEditor/useCodeEditorSearchBridge'
import { useCodeEditorTabs } from './codeEditor/useCodeEditorTabs'
import { useEditorBookmarkHover } from './codeEditor/useEditorBookmarkHover'
import { useEditorBookmarks } from './codeEditor/useEditorBookmarks'
import { useEditorDocument } from './codeEditor/useEditorDocument'
import { useEditorHighlights } from './codeEditor/useEditorHighlights'
import { useEditorIO } from './codeEditor/useEditorIO'
import { useEditorSettings } from './codeEditor/useEditorSettings'

type PaneKey = 'a' | 'b'
interface PaneExpose {
  textareaEl: () => HTMLTextAreaElement | undefined
  focus: () => void
  setScroll: (top: number, left: number) => void
  scrollRangeIntoView: (viewOffset: number) => void
  scheduleLayout: () => void
  autoResizeTextarea: () => void
}

const props = withDefaults(defineProps<CodeEditorProps>(), {
  language: 'text', theme: 'light', showLineNumbers: true, lineHeight: 20, fontSize: 14, tabSize: 2,
  placeholder: undefined, disabled: false, readonly: false, autoResize: true, fill: false,
  minHeight: '120px', maxHeight: undefined, showToolbar: true, softWrap: false, showInvisible: false,
  rulerColumn: 0, fontFamily: "'JetBrains Mono', Monaco, Consolas, monospace", minFontSize: 10, maxFontSize: 32,
  showUndoRedo: true, shortcuts: undefined, searchAutoHide: false, searchNavigation: 'vertical',
  contextMenu: undefined, contextMenuExtra: undefined, bookmarks: undefined, bookmarkIcon: 'flag',
  bookmarkColor: undefined, showMinimap: true, exportFileName: 'code',
  foldable: true, hexFormat: undefined, splitLayout: 'off', splitScrollMode: 'independent',
  splitLockIcon: 'dd-lock', splitUnlockIcon: 'dd-unlock', splitLockTooltip: undefined, splitUnlockTooltip: undefined,
  multiTab: false, tabs: undefined, activeTabId: undefined, maxTabs: 5,
  saveEncoding: 'utf-8', openEncoding: 'utf-8', splitRatio: 0.5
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
  'update:bookmarks': [value: CodeEditorBookmark[]]
  'update:highlights': [value: CodeEditorHighlightRange[]]
  'update:tabs': [value: CodeEditorTab[]]
  'update:activeTabId': [value: string]
  'update:splitLayout': [value: CodeEditorSplitLayout]
  'update:splitScrollMode': [value: CodeEditorSplitScrollMode]
  'update:splitRatio': [value: number]
  'update:saveEncoding': [value: CodeEditorFileEncoding]
  'update:openEncoding': [value: CodeEditorOpenEncoding]
  copy: [text: string]
  import: [payload: { name: string; content: string }]
  export: [payload: { name: string; content: string }]
  'save-as': [payload: { name: string; content: string; encoding: CodeEditorFileEncoding; bytes: Uint8Array }]
  'open-file': [payload: { name: string; content: string; encoding: CodeEditorOpenEncoding }]
  error: [message: string]
}>()

const { t } = useI18n()
const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-code-editor')
const rootRef = ref<HTMLElement>()
const searchPanelRef = ref<InstanceType<typeof CodeEditorSearchPanel>>()
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined

const stateSplitLayout = ref<CodeEditorSplitLayout>(props.splitLayout || 'off')
const stateSplitScrollMode = ref<CodeEditorSplitScrollMode>(props.splitScrollMode || 'independent')
const stateSaveEncoding = ref<CodeEditorFileEncoding>(props.saveEncoding || 'utf-8')
const stateOpenEncoding = ref<CodeEditorOpenEncoding>(props.openEncoding || 'utf-8')
const lockedPane = ref<PaneKey>('a')
const activePaneKey = ref<PaneKey>('a')
const paneInstances = reactive<Partial<Record<PaneKey, PaneExpose>>>({})
const renderedPaneKeys = computed<PaneKey[]>(() => (stateSplitLayout.value === 'off' ? ['a'] : ['a', 'b']))
const { viewsRef, splitRatio, splitDragging, paneCellStyle, startSplitDrag, resetSplitRatio, onSplitDividerKeydown } =
  useCodeEditorSplitResize({ layout: () => stateSplitLayout.value, modelRatio: () => props.splitRatio, onRatioChange: value => emit('update:splitRatio', value), onLayoutChange: () => void nextTick(scheduleAllLayouts) })
const activePane = computed<PaneExpose | undefined>(() => paneInstances[activePaneKey.value] || paneInstances.a)
const textareaRef = computed<HTMLTextAreaElement | undefined>(() => activePane.value?.textareaEl())

function setPaneRef(key: PaneKey, el: unknown): void {
  paneInstances[key] = (el as PaneExpose | null) || undefined
}
function scheduleAllLayouts(): void { paneInstances.a?.scheduleLayout(); paneInstances.b?.scheduleLayout() }
function autoResizePanes(): void { paneInstances.a?.autoResizeTextarea(); paneInstances.b?.autoResizeTextarea() }
const canEdit = (): boolean => !props.disabled && !props.readonly
const focusTextarea = (): void => activePane.value?.focus()

const foldBox: { model?: () => FoldModel; lineOf?: (offset: number) => number } = {}
// textarea.value 把 CRLF 归一化为 LF：TA(LF) 坐标 ↔ 视图坐标须经 EOL 换算，否则选区/高亮逐行偏移
const eolCache = { text: '', crs: [] as number[] }
function currentViewText(): string { return foldBox.model ? foldBox.model().viewText : value.value }
function eolCrs(): number[] {
  const text = currentViewText()
  if (eolCache.text !== text) { eolCache.text = text; eolCache.crs = crPositions(text) }
  return eolCache.crs
}
function taToView(taOffset: number): number { return taToViewOffset(eolCrs(), taOffset) }
function viewToTa(viewOffset: number): number { return viewToTaOffset(eolCrs(), viewOffset) }
const doc = useEditorDocument({
  textareaRef,
  initialValue: props.modelValue ?? '',
  canEdit,
  emitValue: nextValue => emit('update:modelValue', nextValue),
  emitLineChange: line => emit('line-change', line),
  scheduleLayout: scheduleAllLayouts,
  getViewText: source => toTaText(foldBox.model ? foldBox.model().viewText : source),
  fromViewOffset: offset => {
    const viewOffset = taToView(offset)
    return foldBox.model ? foldBox.model().fromViewOffset(viewOffset) : viewOffset
  },
  toViewOffset: offset => viewToTa(foldBox.model ? foldBox.model().toViewOffset(offset) : offset),
  sourceToLine: offset => foldBox.lineOf ? foldBox.lineOf(offset) : 1,
  applyFoldedInput: (nextTaText, s, e) => {
    const mapped = applyTaViewEdit(currentViewText(), nextTaText, s, e)
    return applyFoldedViewEdit(foldBox.model!(), mapped.nextView, mapped.viewSelStart, mapped.viewSelEnd)
  }
})
const { value, activeLine, lineCount, canUndo, canRedo, getSelectionInfo, updateActiveLine, applyEdit, undo, redo, syncExternal } = doc

const tabsEnabled = computed(() => props.multiTab || (!!props.tabs && props.tabs.length > 0))
const effectiveLanguage = computed(() => (tabsEnabled.value && tabCtl.activeTab.value?.language) || props.language)
const folding = useCodeEditorFolding({
  source: value,
  language: () => effectiveLanguage.value,
  enabled: () => props.foldable,
  afterFoldChange: () => doc.refreshViewText()
})
foldBox.model = () => folding.foldModel.value
foldBox.lineOf = offset => folding.lineOfSourceOffset(offset)

function reportError(message: string): void {
  notice.value = message
  emit('error', message)
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 2600)
}

const tabCtl = useCodeEditorTabs({
  enabled: () => tabsEnabled.value,
  initialTabs: () => props.tabs,
  initialActiveTabId: () => props.activeTabId,
  maxTabs: () => props.maxTabs,
  currentValue: value,
  loadDocument: (content, caret) => {
    folding.clearFolds()
    doc.loadDocument(content, caret ?? 0)
    void nextTick(() => { paneInstances.a?.setScroll(0, 0); paneInstances.b?.setScroll(0, 0) })
  },
  emitUpdateTabs: list => emit('update:tabs', list),
  emitUpdateActiveTabId: id => emit('update:activeTabId', id),
  reportMaxReached: limit => reportError(t('ui.codeEditor.maxTabsReached', { max: limit })),
  onAfterSwitch: () => { activePaneKey.value = 'a'; doc.refreshViewText() }
})

const settings = useEditorSettings(
  {
    fontSize: () => props.fontSize, lineHeight: () => props.lineHeight, fontFamily: () => props.fontFamily,
    tabSize: () => props.tabSize, softWrap: () => props.softWrap, showInvisible: () => props.showInvisible,
    rulerColumn: () => props.rulerColumn, minFontSize: () => props.minFontSize, maxFontSize: () => props.maxFontSize
  },
  (event, payload) => { (emit as unknown as (event: string, payload: number | string | boolean) => void)(event, payload) }
)
const {
  fontSize: stateFontSize, lineHeight: stateLineHeight, fontFamily: stateFontFamily, tabSize: stateTabSize,
  softWrap: stateSoftWrap, showInvisible: stateShowInvisible, rulerColumn: stateRulerColumn,
  setFontSize, setLineHeight, zoomIn, zoomOut, setFontFamily, setTabSize, setSoftWrap, setShowInvisible, setRulerColumn
} = settings

const resolvedBookmarkIcon = computed<CodeEditorBookmarkIcon>(() => normalizeBookmarkIcon(props.bookmarkIcon || DEFAULT_BOOKMARK_ICON))
const resolvedBookmarkColor = computed(() => props.bookmarkColor || DEFAULT_BOOKMARK_COLOR)
const highlights = useEditorHighlights({ propsHighlights: () => props.highlights, emitHighlights: list => emit('update:highlights', list) })
const bookmarks = useEditorBookmarks({
  propsBookmarks: () => props.bookmarks,
  emitBookmarks: list => emit('update:bookmarks', list),
  rootRef,
  getDefaultIcon: () => resolvedBookmarkIcon.value,
  getDefaultColor: () => resolvedBookmarkColor.value
})

const searchBridge = useCodeEditorSearchBridge({
  value,
  getSelection: () => { const info = getSelectionInfo(); return { start: info.start, end: info.end } },
  applyEdit,
  updateActiveLine,
  textareaRef,
  activePane,
  folding,
  tabsEnabled,
  tabs: tabCtl.tabs,
  activeTabId: tabCtl.activeTabId,
  switchTab: id => { tabCtl.switchTab(id) },
  replaceTabs: list => tabCtl.replaceTabs(list),
  focusPanelInput: kind => searchPanelRef.value?.focusInput(kind)
})
const {
  searchOpen, searchCollapsed, searchPinned, searchQuery, searchReplacement, searchCaseSensitive,
  searchWholeWord, searchRegex, searchInSelection, searchCurrentIndex, searchMatchCount, searchRegexError,
  searchSelectionRequired, setInSelection, globalSearch, editorMatches,
  onSearchNext, onSearchPrev, onSearchReplace, onSearchReplaceAll, onUpdateAllTabs, closeSearch, openSearchWithFocus, toggleSearchPanel
} = searchBridge

const shortcutSpecs = computed(() => resolveShortcuts(props.shortcuts))
const shortcutLabels = computed(() => ({
  undo: formatShortcut(shortcutSpecs.value.undo),
  redo: formatShortcut(shortcutSpecs.value.redo),
  search: formatShortcut(shortcutSpecs.value.search),
  replace: formatShortcut(shortcutSpecs.value.replace),
  toUpperCase: formatShortcut(shortcutSpecs.value.toUpperCase),
  toLowerCase: formatShortcut(shortcutSpecs.value.toLowerCase)
}))

const { clipboard, menu, handleKeydown, handleWheel } = useCodeEditorCommands({
  value, getSelectionInfo, applyEdit, undo, redo, canUndo, canRedo, canEdit, focusTextarea, textareaRef,
  openSearchWithFocus, getTabSize: () => stateTabSize.value, zoomIn, zoomOut, shortcutLabels, shortcutSpecs,
  hexFormat: () => props.hexFormat, customMenu: () => props.contextMenu, extraMenu: () => props.contextMenuExtra,
  isDisabled: () => props.disabled, isReadonly: () => props.readonly,
  addSelectionHighlight: (start, end, color) => highlights.addSelectionHighlight(start, end, color),
  removeHighlightInRange: (start, end) => highlights.removeInRange(start, end),
  hasHighlightAt: (start, end) => highlights.hasHighlightAt(start, end),
  emitCopy: text => emit('copy', text), reportError, t: key => t(key)
})

function guessFileLanguage(name: string): string | undefined {
  const map: Record<string, string> = { json: 'json', js: 'js', mjs: 'js', cjs: 'js', ts: 'ts', tsx: 'ts', jsx: 'js', go: 'go', xml: 'xml', html: 'html', htm: 'html', vue: 'vue' }
  return map[name.toLowerCase().split('.').pop() || '']
}

const io = useEditorIO({
  value: () => value.value,
  language: () => effectiveLanguage.value,
  exportFileName: () => props.exportFileName || 'code',
  canEdit,
  applyEdit,
  focusTextarea,
  emitImport: payload => emit('import', payload),
  emitExport: payload => emit('export', payload),
  reportError,
  importErrorMessage: () => t('ui.codeEditor.importError'),
  openEncoding: () => stateOpenEncoding.value,
  saveEncoding: () => stateSaveEncoding.value,
  handleOpenedFile: (name, content) => {
    if (!tabsEnabled.value) return false
    tabCtl.addTab({ label: name, content, language: guessFileLanguage(name) })
    return true
  },
  emitSaveAs: payload => emit('save-as', payload),
  emitOpenFile: payload => emit('open-file', payload)
})
const { fileInputRef } = io

const mappedHighlights = computed(() => highlights.localHighlights.value
  .map(range => folding.mapRange(range))
  .filter((range): range is NonNullable<typeof range> => !!range))

function setSplitLayout(layout: CodeEditorSplitLayout): void {
  stateSplitLayout.value = layout
  emit('update:splitLayout', layout)
  void nextTick(scheduleAllLayouts)
}
function setSplitScrollMode(mode: CodeEditorSplitScrollMode): void { stateSplitScrollMode.value = mode; emit('update:splitScrollMode', mode) }
function setSaveEncoding(encoding: CodeEditorFileEncoding): void { stateSaveEncoding.value = encoding; emit('update:saveEncoding', encoding) }
function setOpenEncoding(encoding: CodeEditorOpenEncoding): void { stateOpenEncoding.value = encoding; emit('update:openEncoding', encoding) }
function onToolbarSplit(layout: CodeEditorSplitLayout): void { setSplitLayout(stateSplitLayout.value === layout ? 'off' : layout) }

function isPaneLocked(key: PaneKey): boolean {
  return stateSplitLayout.value !== 'off' && stateSplitScrollMode.value === 'locked' && lockedPane.value === key
}
function paneTitle(key: PaneKey): string {
  if (stateSplitScrollMode.value === 'locked') return t(isPaneLocked(key) ? 'ui.codeEditor.refPane' : 'ui.codeEditor.editPane')
  return t('ui.codeEditor.pane', { index: key === 'a' ? 1 : 2 })
}
function paneLockIcon(key: PaneKey): Component {
  const locked = isPaneLocked(key)
  return resolveFasIcon(locked ? props.splitLockIcon : props.splitUnlockIcon) || (locked ? DdLock : DdUnlock)
}
function paneLockTitle(key: PaneKey): string {
  return isPaneLocked(key) ? (props.splitLockTooltip || t('ui.codeEditor.lockRefTip')) : (props.splitUnlockTooltip || t('ui.codeEditor.unlockRefTip'))
}
function toggleLockPane(key: PaneKey): void {
  if (isPaneLocked(key)) setSplitScrollMode('independent')
  else { lockedPane.value = key; setSplitScrollMode('locked') }
}

let syncingScroll = false
function onPaneScroll(key: PaneKey, pos: { top: number; left: number }): void {
  onBookmarkLeave()
  if (stateSplitLayout.value === 'off' || stateSplitScrollMode.value !== 'linked' || syncingScroll) return
  const other = paneInstances[key === 'a' ? 'b' : 'a']
  if (!other) return
  syncingScroll = true
  other.setScroll(pos.top, pos.left)
  void nextTick(() => { syncingScroll = false })
}

function onPaneInput(key: PaneKey, event: Event): void {
  activePaneKey.value = key
  const target = event.target as HTMLTextAreaElement
  if (!canEdit() || target.closest('fieldset[disabled]')) return
  doc.handleViewInput(target.value, target.selectionStart ?? target.value.length, target.selectionEnd ?? target.selectionStart ?? target.value.length)
  updateActiveLine()
}
function onPaneKeydown(key: PaneKey, event: KeyboardEvent): void { activePaneKey.value = key; handleKeydown(event) }
function onSelectionUpdate(): void { updateActiveLine() }
function onPaneContextmenu(key: PaneKey, event: MouseEvent): void { activePaneKey.value = key; menu.openContextMenu(event) }
function handleFocus(event: FocusEvent): void { emit('focus', event) }
function handleBlur(event: FocusEvent): void { emit('blur', event) }

const gutterWidth = computed(() => Math.max(26, Math.ceil(String(lineCount.value).length * Math.max(10, stateFontSize.value - 2) * 0.62) + 14))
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

const { hover: bookmarkHover, show: onBookmarkHover, hide: onBookmarkLeave } = useEditorBookmarkHover({
  getBookmarks: () => bookmarks.localBookmarks.value,
  getDefaultIcon: () => resolvedBookmarkIcon.value,
  getDefaultColor: () => resolvedBookmarkColor.value,
  rootRef
})
function handleBookmarkClick(line: number, event: MouseEvent): void { onBookmarkLeave(); bookmarks.onBookmarkClick(line, event) }
function handleBookmarkSave(payload: { note: string; icon?: CodeEditorBookmarkIcon; color?: string }): void { onBookmarkLeave(); bookmarks.saveNote(payload) }
function handleBookmarkRemove(): void { onBookmarkLeave(); bookmarks.remove() }

watch(() => props.modelValue, nextValue => syncExternal(nextValue ?? ''))
watch(() => props.splitLayout, value => { if (value !== undefined) stateSplitLayout.value = value })
watch(() => props.splitScrollMode, value => { if (value !== undefined) stateSplitScrollMode.value = value })
watch(() => props.saveEncoding, value => { if (value) stateSaveEncoding.value = value })
watch(() => props.openEncoding, value => { if (value) stateOpenEncoding.value = value })
watch(value, (next, previous) => {
  highlights.applyTextChange(previous, next)
  if (tabsEnabled.value) tabCtl.syncActiveContent(next)
}, { flush: 'sync' })

watch(
  [value, folding.viewText, () => props.language, effectiveLanguage, stateFontSize, stateLineHeight, stateFontFamily, stateTabSize, stateSoftWrap, stateShowInvisible, () => props.showLineNumbers, () => props.autoResize, () => props.minHeight, () => props.maxHeight],
  () => { void nextTick(() => { autoResizePanes(); scheduleAllLayouts(); updateActiveLine() }) }
)

onBeforeUnmount(() => { if (noticeTimer) clearTimeout(noticeTimer) })

defineExpose({
  focus: focusTextarea, undo, redo, openSearch: () => openSearchWithFocus('search'),
  addTab: (init?: { content?: string; label?: string; language?: string }) => tabCtl.addTab(init),
  closeTab: (id: string) => tabCtl.closeTab(id),
  switchTab: (id: string) => tabCtl.switchTab(id),
  openFile: () => io.triggerImport(),
  saveAs: (encoding?: CodeEditorFileEncoding) => io.exportCode(encoding),
  expandAllFolds: () => folding.expandAll(),
  collapseAllFolds: () => folding.collapseAll(),
  setSplitLayout,
  setSplitScrollMode
})
</script>

<style scoped src="./codeEditor/GCodeEditor.styles.css"></style>
