<template>
  <div
    class="g-binary-editor"
    :class="{ 'g-binary-editor--fill': fill }"
    data-testid="g-binary-editor"
    @keydown="handleKeydown"
  >
    <BinaryToolbar
      v-if="showToolbar"
      ref="toolbarRef"
      :total-size="session.totalSize.value"
      :readonly="readonly"
      :can-undo="session.canUndo.value"
      :can-redo="session.canRedo.value"
      :copied-kind="copiedKind"
      :search-open="search.open.value"
      :replace-open="search.showReplace.value"
      :has-hash-provider="hasHashProvider"
      :bytes-per-line-mode="colsMode"
      :minimap-open="minimapOpen"
      :inspector-open="inspectorOpen"
      :active-side-tab="activeSideTab"
      @undo="session.undo()"
      @redo="session.redo()"
      @copy-hex="clipboard.copyHex()"
      @copy-bytes="clipboard.copyBytes()"
      @paste="clipboard.pasteOverwrite()"
      @fill="clipboard.fillSelection($event)"
      @toggle-search="toggleSearch"
      @goto-offset="session.goToOffset($event)"
      @toggle-bookmark="session.toggleBookmarkAtCursor()"
      @open-side-tab="openSideTab"
      @update:bytes-per-line-mode="colsMode = $event"
      @toggle-minimap="minimapOpen = !minimapOpen"
      @toggle-inspector="toggleInspector"
    />

    <BinarySearchBar
      v-if="search.open.value"
      ref="searchBarRef"
      :mode="search.mode.value"
      :pattern="search.pattern.value"
      :case-sensitive="search.caseSensitive.value"
      :replace-text="search.replaceText.value"
      :show-replace="search.showReplace.value"
      :readonly="readonly"
      :total-matches="search.matches.value.length"
      :current-index="search.currentIndex.value"
      :searching="search.searching.value"
      :invalid-hex="search.invalidHex.value"
      :can-replace="search.canReplace.value"
      @update:mode="search.mode.value = $event"
      @update:pattern="search.pattern.value = $event"
      @update:case-sensitive="search.caseSensitive.value = $event"
      @update:replace-text="search.replaceText.value = $event"
      @update:show-replace="search.showReplace.value = $event"
      @prev="search.findPrev()"
      @next="search.findNext()"
      @replace-current="search.replaceCurrent()"
      @replace-all="search.replaceAll()"
      @close="closeSearch"
    />

    <div class="g-binary-editor__workspace">
      <div v-if="session.totalSize.value === 0" class="g-binary-editor__empty" data-testid="binary-empty">
        <DdEmptyBox size="32" />
        <span>{{ emptyText || t('ui.binaryEditor.empty') }}</span>
      </div>

      <template v-else>
        <BinaryGrid
          ref="gridRef"
          :document="session.doc.value"
          :version="session.docVersion.value"
          :bytes-per-line="resolvedCols"
          :cursor="session.cursor.value"
          :selection="session.selection.value"
          :active-region="session.activeRegion.value"
          :readonly="readonly"
          :dirty-offsets="session.dirtyOffsets.value"
          :search-matches="search.matches.value"
          :current-match-index="search.currentIndex.value"
          :bookmarks="session.bookmarkList.value"
          :highlights="highlights"
          :pending-nibble="session.pendingNibble.value"
          @select-start="onSelectStart"
          @select-drag="onSelectDrag"
          @commit-byte="onCommitInlineByte"
          @resize-width="gridWidth = $event"
        />

        <BinaryMinimap
          v-if="minimapOpen"
          :document="session.doc.value"
          :version="session.docVersion.value"
          :bytes-per-line="resolvedCols"
          :bookmarks="session.bookmarkList.value"
          :scroll-element="gridScrollElement"
        />
      </template>

      <BinaryInspectorPanel
        v-if="inspectorOpen"
        :active-tab="activeSideTab"
        :endianness="session.endianness.value"
        :cursor="session.cursor.value"
        :total-size="session.totalSize.value"
        :inspector-entries="session.inspectorEntries.value"
        :bookmarks="session.bookmarkList.value"
        :has-hash-provider="hasHashProvider"
        :has-selection="session.selection.value !== null"
        :hash-algorithm="session.hashAlgorithm.value"
        :hash-scope="session.hashScope.value"
        :hash-loading="session.hashLoading.value"
        :hash-result="session.hashResult.value"
        :hash-error="session.hashError.value"
        @update:active-tab="activeSideTab = $event"
        @update:endianness="session.endianness.value = $event"
        @update:hash-algorithm="session.hashAlgorithm.value = $event"
        @update:hash-scope="session.hashScope.value = $event"
        @add-bookmark="addBookmarkAtCursor"
        @jump-bookmark="onJumpBookmark"
        @remove-bookmark="session.removeBookmark($event)"
        @calculate-hash="session.calculateHash()"
        @close="toggleInspector"
      />
    </div>

    <BinaryStatusBar
      v-if="showStatusBar"
      :total-size="session.totalSize.value"
      :cursor="session.cursor.value"
      :selection="session.selection.value"
      :current-byte="session.currentByte.value"
      :readonly="readonly"
      :dirty-count="session.dirtyOffsets.value.size"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdEmptyBox } from '../icon/ddCompatIcons'
import { resolveBytesPerLine } from './binary/binaryGridLayout'
import { useBinaryClipboard } from './binary/useBinaryClipboard'
import { useBinaryEditorSession } from './binary/useBinaryEditorSession'
import { useBinaryKeyboard } from './binary/useBinaryKeyboard'
import { useBinarySearchState } from './binary/useBinarySearchState'
import BinaryGrid from './binary/BinaryGrid.vue'
import BinaryInspectorPanel from './binary/BinaryInspectorPanel.vue'
import BinaryMinimap from './binary/BinaryMinimap.vue'
import BinarySearchBar from './binary/BinarySearchBar.vue'
import BinaryStatusBar from './binary/BinaryStatusBar.vue'
import BinaryToolbar from './binary/BinaryToolbar.vue'
import type {
  BinaryBookmark,
  BinaryByteRange,
  BinaryBytesPerLineMode,
  BinaryChangeEvent,
  BinaryEditRegion,
  BinaryEditorProps,
  BinarySearchQuery,
  BinarySideTab
} from './binary/binaryTypes'

const props = withDefaults(defineProps<BinaryEditorProps>(), {
  modelValue: null,
  source: null,
  readonly: false,
  bytesPerLine: 'auto',
  showMinimap: true,
  showInspector: true,
  showToolbar: true,
  showStatusBar: true,
  highlights: () => [],
  bookmarks: undefined,
  hashProvider: null,
  searchProvider: null,
  maxHistory: 200,
  emptyText: '',
  fill: false
})

const emit = defineEmits<{
  'update:modelValue': [bytes: Uint8Array]
  'update:showInspector': [open: boolean]
  'update:bookmarks': [bookmarks: BinaryBookmark[]]
  change: [event: BinaryChangeEvent]
  select: [payload: { cursor: number; range: BinaryByteRange | null }]
}>()

const { t } = useI18n()

const toolbarRef = ref<InstanceType<typeof BinaryToolbar> | null>(null)
const searchBarRef = ref<InstanceType<typeof BinarySearchBar> | null>(null)
const gridRef = ref<InstanceType<typeof BinaryGrid> | null>(null)

const colsMode = ref<BinaryBytesPerLineMode>(props.bytesPerLine)
const gridWidth = ref(800)
const minimapOpen = ref(props.showMinimap)
const inspectorOpen = ref(props.showInspector)
const activeSideTab = ref<BinarySideTab>('inspector')
const copiedKind = ref<'hex' | 'bytes' | null>(null)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

const gridScrollElement = computed(() => gridRef.value?.scrollElement ?? null)
const hasHashProvider = computed(() => typeof props.hashProvider === 'function')
const resolvedCols = computed(() => resolveBytesPerLine(colsMode.value, gridWidth.value))

const session = useBinaryEditorSession({
  modelValue: () => props.modelValue,
  source: () => props.source,
  readonly: () => props.readonly,
  maxHistory: () => props.maxHistory,
  bookmarksProp: () => props.bookmarks,
  hashProvider: () => props.hashProvider,
  onEmitModel: (bytes) => emit('update:modelValue', bytes),
  onEmitChange: (event) => emit('change', event),
  onEmitSelect: (payload) => emit('select', payload),
  onEmitBookmarks: (bookmarks) => emit('update:bookmarks', bookmarks),
  onEnsureVisible: (offset) => gridRef.value?.ensureOffsetVisible(offset),
  onScrollToOffset: (offset) => gridRef.value?.scrollToOffset(offset)
})

const clipboard = useBinaryClipboard({
  readRange: (range) => session.doc.value.read(range.start, range.end - range.start + 1),
  getActiveRange: () => (
    session.selection.value
    ?? (session.totalSize.value > 0 ? { start: session.cursor.value, end: session.cursor.value } : null)
  ),
  getCursor: () => session.cursor.value,
  isReadonly: () => props.readonly,
  applyOverwrite: session.applyOverwrite,
  onCopied: (kind) => {
    copiedKind.value = kind
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copiedKind.value = null
    }, 1200)
  }
})

const search = useBinarySearchState({
  document: session.doc,
  version: session.docVersion,
  readonly: () => props.readonly,
  searchProvider: () => props.searchProvider,
  applyBatchOverwrite: session.applyBatchOverwrite,
  onSelectMatch: (match) => session.selectRange(match.offset, match.offset + match.length - 1)
})

const { handleKeydown } = useBinaryKeyboard({
  getTotalSize: () => session.totalSize.value,
  getBytesPerLine: () => resolvedCols.value,
  getCursor: () => session.cursor.value,
  getActiveRegion: () => session.activeRegion.value,
  isReadonly: () => props.readonly,
  moveCursor: session.moveCursor,
  selectAll: session.selectAll,
  inputHexNibble: session.inputHexNibble,
  inputAsciiChar: session.inputAsciiChar,
  cancelNibble: () => { session.pendingNibble.value = null },
  openSearch: (withReplace) => {
    search.open.value = true
    search.showReplace.value = withReplace && !props.readonly
    nextTick(() => searchBarRef.value?.focusInput())
  },
  openGoto: () => toolbarRef.value?.openGoto(),
  toggleBookmarkAtCursor: session.toggleBookmarkAtCursor,
  undo: session.undo,
  redo: session.redo,
  copyHex: () => void clipboard.copyHex(),
  copyBytes: () => void clipboard.copyBytes(),
  pasteOverwrite: () => void clipboard.pasteOverwrite()
})

function onSelectStart(payload: { offset: number; region: BinaryEditRegion; shiftKey: boolean }) {
  session.pendingNibble.value = null
  session.activeRegion.value = payload.region
  session.moveCursor(payload.offset, payload.shiftKey)
}

function onSelectDrag(offset: number) {
  if (session.totalSize.value <= 0) return
  const clamped = Math.max(0, Math.min(session.totalSize.value - 1, offset))
  if (session.selectionAnchor.value === null) session.selectionAnchor.value = session.cursor.value
  session.selectionFocus.value = clamped
  session.cursor.value = clamped
  emit('select', { cursor: clamped, range: session.selection.value })
}

function onCommitInlineByte(payload: { offset: number; value: number; advance: boolean }) {
  session.applyOverwrite(payload.offset, new Uint8Array([payload.value & 0xff]))
  if (payload.advance && payload.offset + 1 < session.totalSize.value) {
    session.moveCursor(payload.offset + 1, false)
  }
}

function toggleSearch(withReplace: boolean) {
  if (search.open.value && search.showReplace.value === withReplace) {
    search.open.value = false
    return
  }
  search.open.value = true
  search.showReplace.value = withReplace && !props.readonly
  nextTick(() => searchBarRef.value?.focusInput())
}

function closeSearch() {
  search.open.value = false
  gridRef.value?.focusGrid()
}

function addBookmarkAtCursor(label: string) {
  if (session.totalSize.value <= 0) return
  session.addBookmark(session.cursor.value, label)
}

function onJumpBookmark(bm: BinaryBookmark) {
  const len = Math.max(1, bm.length ?? 1)
  session.selectRange(bm.offset, Math.min(session.totalSize.value - 1, bm.offset + len - 1))
}

function toggleInspector() {
  inspectorOpen.value = !inspectorOpen.value
  emit('update:showInspector', inspectorOpen.value)
}

function openSideTab(tab: BinarySideTab) {
  if (tab === 'checksum' && !hasHashProvider.value) return
  activeSideTab.value = tab
  if (!inspectorOpen.value) {
    inspectorOpen.value = true
    emit('update:showInspector', true)
  }
}

watch(() => props.bytesPerLine, (val) => { colsMode.value = val })
watch(() => props.showInspector, (val) => { inspectorOpen.value = val })
watch(() => props.showMinimap, (val) => { minimapOpen.value = val })
watch(hasHashProvider, (has) => {
  if (!has && activeSideTab.value === 'checksum') activeSideTab.value = 'inspector'
})

onBeforeUnmount(() => {
  clearTimeout(copiedTimer)
})

function find(query: BinarySearchQuery) {
  search.open.value = true
  search.mode.value = query.mode
  search.caseSensitive.value = Boolean(query.caseSensitive)
  search.pattern.value = query.pattern
}

defineExpose({
  goToOffset: session.goToOffset,
  selectRange: session.selectRange,
  undo: session.undo,
  redo: session.redo,
  find,
  findNext: search.findNext,
  findPrev: search.findPrev,
  addBookmark: session.addBookmark,
  removeBookmark: session.removeBookmark,
  getBytes: () => session.doc.value.toUint8Array(),
  focus: () => gridRef.value?.focusGrid()
})
</script>

<style scoped>
.g-binary-editor {
  container: g-binary-editor / inline-size;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 320px;
  height: 460px;
  border: 1px solid rgb(var(--c-slate-200, 226 232 240));
  border-radius: 6px;
  background: rgb(var(--c-white, 255 255 255));
  color: rgb(var(--c-slate-800, 30 41 59));
  overflow: hidden;
}

.g-binary-editor--fill {
  height: 100%;
  min-height: 0;
}

.g-binary-editor__workspace {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.g-binary-editor__empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: rgb(var(--c-slate-400, 148 163 184));
  font-size: 13px;
}

@container g-binary-editor (max-width: 740px) {
  .g-binary-editor__workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: minmax(100px, 1fr) auto;
  }

  .g-binary-editor__empty {
    grid-column: 1 / -1;
  }
}
</style>
