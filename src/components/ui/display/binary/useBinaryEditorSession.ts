import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { normalizeByteRange } from '../hexUtils/hexSelection'
import { BinaryUndoStack, createMemoryDocument, createSourceDocument } from './binaryDocument'
import { inspectBytes } from './binaryInspector'
import type {
  BinaryBookmark,
  BinaryByteRange,
  BinaryChangeEvent,
  BinaryDataSource,
  BinaryDocument,
  BinaryEditRegion,
  BinaryEndianness,
  BinaryHashAlgorithm,
  BinaryHashProvider,
  BinaryHashScope
} from './binaryTypes'

interface SessionOptions {
  modelValue: () => Uint8Array | null | undefined
  source: () => BinaryDataSource | null | undefined
  readonly: () => boolean
  maxHistory: () => number
  bookmarksProp: () => BinaryBookmark[] | undefined
  hashProvider: () => BinaryHashProvider | null | undefined
  onEmitModel: (bytes: Uint8Array) => void
  onEmitChange: (event: BinaryChangeEvent) => void
  onEmitSelect: (payload: { cursor: number; range: BinaryByteRange | null }) => void
  onEmitBookmarks: (bookmarks: BinaryBookmark[]) => void
  onEnsureVisible: (offset: number) => void
  onScrollToOffset: (offset: number) => void
}

export function useBinaryEditorSession(options: SessionOptions) {
  const initialSource = options.source()
  const doc = shallowRef<BinaryDocument>(
    initialSource ? createSourceDocument(initialSource) : createMemoryDocument(options.modelValue())
  )
  const docVersion = ref(0)
  const undoStack = new BinaryUndoStack(options.maxHistory())
  const canUndo = ref(false)
  const canRedo = ref(false)
  const dirtyOffsets = ref<Set<number>>(new Set())
  const originalBytes = new Map<number, number>()

  const cursor = ref(0)
  const selectionAnchor = ref<number | null>(null)
  const selectionFocus = ref<number | null>(null)
  const activeRegion = ref<BinaryEditRegion>('hex')
  const pendingNibble = ref<{ offset: number; high: string } | null>(null)
  const endianness = ref<BinaryEndianness>('le')

  const internalBookmarks = ref<BinaryBookmark[]>(
    options.bookmarksProp() ? [...options.bookmarksProp()!] : []
  )
  const hashAlgorithm = ref<BinaryHashAlgorithm>('SHA-256')
  const hashScope = ref<BinaryHashScope>('all')
  const hashLoading = ref(false)
  const hashResult = ref('')
  const hashError = ref('')

  let hashToken = 0
  let emittedModel: Uint8Array | null = null
  let unsubscribeDoc: (() => void) | null = null

  const totalSize = computed(() => {
    void docVersion.value
    return doc.value.size()
  })

  const selection = computed<BinaryByteRange | null>(() => {
    if (selectionAnchor.value === null || selectionFocus.value === null || totalSize.value <= 0) return null
    return normalizeByteRange(selectionAnchor.value, selectionFocus.value, totalSize.value)
  })

  const currentByte = computed<number | null>(() => {
    void docVersion.value
    if (totalSize.value <= 0 || cursor.value >= totalSize.value) return null
    const slice = doc.value.read(cursor.value, 1)
    return slice.length ? slice[0] : null
  })

  const inspectorEntries = computed(() => {
    void docVersion.value
    if (totalSize.value <= 0) return inspectBytes(new Uint8Array(0), endianness.value)
    return inspectBytes(doc.value.read(cursor.value, 32), endianness.value)
  })

  const bookmarkList = computed(() => options.bookmarksProp() ?? internalBookmarks.value)

  function syncHistoryFlags() {
    canUndo.value = undoStack.canUndo()
    canRedo.value = undoStack.canRedo()
  }

  function bindDocument(nextDoc: BinaryDocument) {
    unsubscribeDoc?.()
    doc.value = nextDoc
    unsubscribeDoc = nextDoc.onChange((event) => {
      docVersion.value++
      const nextDirty = new Set(dirtyOffsets.value)
      for (const patch of event.patches) {
        for (let i = 0; i < patch.newBytes.length; i++) {
          const offset = patch.offset + i
          if (!originalBytes.has(offset)) originalBytes.set(offset, patch.oldBytes[i])
          if (patch.newBytes[i] === originalBytes.get(offset)) nextDirty.delete(offset)
          else nextDirty.add(offset)
        }
      }
      dirtyOffsets.value = nextDirty
      if (!event.patches.length) return
      hashToken++
      hashLoading.value = false
      hashResult.value = ''
      options.onEmitChange(event)
      if (!options.source()) {
        emittedModel = nextDoc.toUint8Array()
        options.onEmitModel(emittedModel)
      }
    })
    docVersion.value++
    undoStack.clear()
    originalBytes.clear()
    dirtyOffsets.value = new Set()
    syncHistoryFlags()
    const maxIdx = Math.max(0, nextDoc.size() - 1)
    cursor.value = Math.min(cursor.value, maxIdx)
    selectionAnchor.value = null
    selectionFocus.value = null
    pendingNibble.value = null
    hashToken++
    hashLoading.value = false
    hashResult.value = ''
    hashError.value = ''
    void nextTick(() => options.onScrollToOffset(cursor.value))
  }

  bindDocument(doc.value)

  function applyBatchOverwrite(entries: Array<{ offset: number; bytes: Uint8Array }>): boolean {
    if (options.readonly() || totalSize.value <= 0) return false
    const cursorBefore = cursor.value
    const patches = doc.value.writeBatch(entries, 'edit')
    if (!patches.length) return false
    undoStack.push({ patches, cursorBefore, cursorAfter: cursor.value })
    syncHistoryFlags()
    return true
  }

  function applyOverwrite(offset: number, bytes: Uint8Array): boolean {
    return applyBatchOverwrite([{ offset, bytes }])
  }

  function moveCursor(offset: number, extendSelection: boolean) {
    if (totalSize.value <= 0) return
    const clamped = Math.max(0, Math.min(totalSize.value - 1, offset))
    if (extendSelection) {
      if (selectionAnchor.value === null) selectionAnchor.value = cursor.value
      selectionFocus.value = clamped
    } else {
      selectionAnchor.value = clamped
      selectionFocus.value = clamped
    }
    cursor.value = clamped
    options.onEnsureVisible(clamped)
    options.onEmitSelect({ cursor: clamped, range: selection.value })
  }

  function selectRange(start: number, end: number) {
    if (totalSize.value <= 0) return
    const range = normalizeByteRange(start, end, totalSize.value)
    if (!range) return
    selectionAnchor.value = range.start
    selectionFocus.value = range.end
    cursor.value = range.start
    options.onScrollToOffset(range.start)
    options.onEmitSelect({ cursor: cursor.value, range })
  }

  function selectAll() {
    if (totalSize.value <= 0) return
    selectionAnchor.value = 0
    selectionFocus.value = totalSize.value - 1
    cursor.value = 0
    options.onEmitSelect({ cursor: 0, range: selection.value })
  }

  function goToOffset(offset: number) {
    if (totalSize.value <= 0) return
    const clamped = Math.max(0, Math.min(totalSize.value - 1, Math.floor(offset)))
    selectionAnchor.value = clamped
    selectionFocus.value = clamped
    cursor.value = clamped
    options.onScrollToOffset(clamped)
    options.onEmitSelect({ cursor: clamped, range: selection.value })
  }

  function undo() {
    if (options.readonly()) return
    pendingNibble.value = null
    const entry = undoStack.undo(doc.value)
    syncHistoryFlags()
    if (entry) moveCursor(entry.cursorBefore, false)
  }

  function redo() {
    if (options.readonly()) return
    pendingNibble.value = null
    const entry = undoStack.redo(doc.value)
    syncHistoryFlags()
    if (entry) moveCursor(entry.cursorAfter, false)
  }

  function inputHexNibble(nibbleHex: string) {
    if (options.readonly() || totalSize.value <= 0) return
    const off = cursor.value
    if (pendingNibble.value && pendingNibble.value.offset === off) {
      const value = Number.parseInt(pendingNibble.value.high + nibbleHex, 16)
      pendingNibble.value = null
      applyOverwrite(off, new Uint8Array([value]))
      if (off + 1 < totalSize.value) moveCursor(off + 1, false)
    } else {
      pendingNibble.value = { offset: off, high: nibbleHex }
    }
  }

  function inputAsciiChar(charCode: number) {
    if (options.readonly() || totalSize.value <= 0) return
    pendingNibble.value = null
    const off = cursor.value
    applyOverwrite(off, new Uint8Array([charCode & 0xff]))
    if (off + 1 < totalSize.value) moveCursor(off + 1, false)
  }

  function updateBookmarks(next: BinaryBookmark[]) {
    if (options.bookmarksProp() === undefined) internalBookmarks.value = next
    options.onEmitBookmarks(next)
  }

  function addBookmark(offset: number, label?: string): BinaryBookmark {
    const clamped = Math.max(0, Math.min(Math.max(0, totalSize.value - 1), Math.floor(offset)))
    const bm: BinaryBookmark = {
      id: `bm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      offset: clamped,
      label: label || `0x${clamped.toString(16).toUpperCase()}`,
      length: selection.value ? selection.value.end - selection.value.start + 1 : 1
    }
    updateBookmarks([...bookmarkList.value, bm])
    return bm
  }

  function removeBookmark(id: string) {
    updateBookmarks(bookmarkList.value.filter((b) => b.id !== id))
  }

  function toggleBookmarkAtCursor() {
    if (totalSize.value <= 0) return
    const existing = bookmarkList.value.find((b) => b.offset === cursor.value)
    if (existing) removeBookmark(existing.id)
    else addBookmark(cursor.value)
  }

  async function calculateHash() {
    const provider = options.hashProvider()
    if (!provider || totalSize.value <= 0) return
    const useSelection = hashScope.value === 'selection' && selection.value !== null
    const range: BinaryByteRange = useSelection && selection.value
      ? selection.value
      : { start: 0, end: totalSize.value - 1 }
    const token = ++hashToken
    const algorithm = hashAlgorithm.value
    hashLoading.value = true
    hashResult.value = ''
    hashError.value = ''
    try {
      const bytes = await doc.value.readAsync(range.start, range.end - range.start + 1)
      if (token !== hashToken) return
      const result = await provider({ algorithm, scope: useSelection ? 'selection' : 'all', range, bytes })
      if (token === hashToken) hashResult.value = result
    } catch (error) {
      if (token === hashToken) hashError.value = error instanceof Error ? error.message : String(error)
    } finally {
      if (token === hashToken) hashLoading.value = false
    }
  }

  watch(options.source, (nextSource) => {
    if (nextSource) bindDocument(createSourceDocument(nextSource))
    else bindDocument(createMemoryDocument(options.modelValue()))
  })

  watch(options.modelValue, (nextBytes) => {
    if (options.source()) return
    if (nextBytes === emittedModel) return
    bindDocument(createMemoryDocument(nextBytes))
  })

  watch([hashAlgorithm, hashScope, selection, options.hashProvider], () => {
    hashToken++
    hashLoading.value = false
    hashResult.value = ''
    hashError.value = ''
  })

  watch(options.readonly, () => { pendingNibble.value = null })
  watch(options.maxHistory, (limit) => {
    undoStack.setLimit(limit)
    syncHistoryFlags()
  })

  onBeforeUnmount(() => {
    unsubscribeDoc?.()
  })

  return {
    doc,
    docVersion,
    canUndo,
    canRedo,
    dirtyOffsets,
    cursor,
    selection,
    selectionAnchor,
    selectionFocus,
    activeRegion,
    pendingNibble,
    endianness,
    totalSize,
    currentByte,
    inspectorEntries,
    bookmarkList,
    hashAlgorithm,
    hashScope,
    hashLoading,
    hashResult,
    hashError,
    applyBatchOverwrite,
    applyOverwrite,
    moveCursor,
    selectRange,
    selectAll,
    goToOffset,
    undo,
    redo,
    inputHexNibble,
    inputAsciiChar,
    addBookmark,
    removeBookmark,
    toggleBookmarkAtCursor,
    calculateHash
  }
}
