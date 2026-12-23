import { computed, nextTick, ref, type Ref } from 'vue'
import { useEditorHistory, type EditorHistoryEntry } from './useEditorHistory'

export interface EditorDocumentContext {
  textareaRef: Ref<HTMLTextAreaElement | undefined>
  initialValue: string
  canEdit: () => boolean
  emitValue: (value: string) => void
  emitLineChange: (line: number) => void
  scheduleLayout: () => void
  getViewText?: (source: string) => string
  fromViewOffset?: (viewOffset: number) => number
  toViewOffset?: (sourceOffset: number) => number
  sourceToLine?: (sourceOffset: number) => number
  applyFoldedInput?: (nextViewText: string, viewSelStart: number, viewSelEnd: number) => { nextSource: string; selStart: number; selEnd: number }
}

export interface EditorSelectionInfo {
  start: number
  end: number
  text: string
}

export function useEditorDocument(ctx: EditorDocumentContext) {
  const value = ref(ctx.initialValue)
  const activeLine = ref(1)
  const lineCount = computed(() => Math.max(1, value.value.split('\n').length))
  const history = useEditorHistory()
  history.reset({ value: value.value, start: 0, end: 0 })
  const { canUndo, canRedo } = history

  function getSelectionInfo(): EditorSelectionInfo {
    const el = ctx.textareaRef.value
    const rawStart = el?.selectionStart ?? 0
    const rawEnd = el?.selectionEnd ?? rawStart
    const start = Math.min(ctx.fromViewOffset ? ctx.fromViewOffset(rawStart) : rawStart, value.value.length)
    const end = Math.min(ctx.fromViewOffset ? ctx.fromViewOffset(rawEnd) : rawEnd, value.value.length)
    return { start, end: Math.max(start, end), text: value.value.slice(start, end) }
  }

  function updateActiveLine(): void {
    const input = ctx.textareaRef.value
    if (!input) return
    const caret = input.selectionDirection === 'backward' ? input.selectionStart : input.selectionEnd
    const line = ctx.sourceToLine
      ? ctx.sourceToLine(ctx.fromViewOffset ? ctx.fromViewOffset(caret) : caret)
      : input.value.slice(0, caret).split('\n').length
    if (line !== activeLine.value) {
      activeLine.value = line
      ctx.emitLineChange(line)
    }
  }

  function writeSelection(nextValue: string, start: number, end: number): void {
    const viewText = ctx.getViewText ? ctx.getViewText(nextValue) : nextValue
    const viewStart = ctx.toViewOffset ? ctx.toViewOffset(start) : start
    const viewEnd = ctx.toViewOffset ? ctx.toViewOffset(end) : end
    void nextTick(() => {
      const el = ctx.textareaRef.value
      if (el) {
        const liveView = ctx.getViewText ? ctx.getViewText(value.value) : viewText
        const liveStart = ctx.toViewOffset ? ctx.toViewOffset(start) : viewStart
        const liveEnd = ctx.toViewOffset ? ctx.toViewOffset(end) : viewEnd
        if (el.value !== liveView) el.value = liveView
        el.setSelectionRange(liveStart, liveEnd)
        updateActiveLine()
      }
      ctx.scheduleLayout()
    })
  }

  function refreshViewText(): void {
    const el = ctx.textareaRef.value
    if (!el) return
    const info = getSelectionInfo()
    void nextTick(() => {
      const target = ctx.textareaRef.value
      if (!target) return
      const liveView = ctx.getViewText ? ctx.getViewText(value.value) : value.value
      if (target.value !== liveView) target.value = liveView
      const vs = ctx.toViewOffset ? ctx.toViewOffset(info.start) : info.start
      const ve = ctx.toViewOffset ? ctx.toViewOffset(info.end) : info.end
      target.setSelectionRange(vs, ve)
      updateActiveLine()
      ctx.scheduleLayout()
    })
  }

  function applyEdit(nextValue: string, start?: number, end?: number, kind = 'edit'): void {
    const selectionStart = Math.min(start ?? nextValue.length, nextValue.length)
    const selectionEnd = Math.min(end ?? selectionStart, nextValue.length)
    value.value = nextValue
    history.record({ value: nextValue, start: selectionStart, end: selectionEnd }, kind)
    ctx.emitValue(nextValue)
    writeSelection(nextValue, selectionStart, selectionEnd)
  }

  function recordTyping(nextValue: string, start: number, end: number): void {
    value.value = nextValue
    history.record({ value: nextValue, start, end }, 'input')
    ctx.emitValue(nextValue)
    ctx.scheduleLayout()
  }

  function handleViewInput(nextViewText: string, viewSelStart: number, viewSelEnd: number): void {
    if (!ctx.applyFoldedInput || !ctx.fromViewOffset) {
      recordTyping(nextViewText, viewSelStart, viewSelEnd)
      return
    }
    const { nextSource, selStart, selEnd } = ctx.applyFoldedInput(nextViewText, viewSelStart, viewSelEnd)
    value.value = nextSource
    history.record({ value: nextSource, start: selStart, end: selEnd }, 'input')
    ctx.emitValue(nextSource)
    ctx.scheduleLayout()
  }

  function resetViewSelection(start: number, end: number): void {
    void nextTick(() => {
      const el = ctx.textareaRef.value
      if (!el) return
      const liveView = ctx.getViewText ? ctx.getViewText(value.value) : value.value
      if (el.value !== liveView) el.value = liveView
      el.setSelectionRange(start, end)
      updateActiveLine()
    })
  }

  function loadDocument(text: string, selectionStart = 0): void {
    value.value = text
    history.reset({ value: text, start: selectionStart, end: selectionStart })
    ctx.emitValue(text)
    writeSelection(text, selectionStart, selectionStart)
  }

  function applyHistoryEntry(entry: EditorHistoryEntry | null): void {
    if (!entry) return
    const start = Math.min(entry.start, entry.value.length)
    const end = Math.min(entry.end, entry.value.length)
    value.value = entry.value
    ctx.emitValue(entry.value)
    writeSelection(entry.value, start, end)
  }

  function undo(): void {
    if (!ctx.canEdit()) return
    applyHistoryEntry(history.undo())
  }

  function redo(): void {
    if (!ctx.canEdit()) return
    applyHistoryEntry(history.redo())
  }

  function syncExternal(nextValue: string): void {
    if (nextValue === value.value) return
    value.value = nextValue
    history.record({ value: nextValue, start: 0, end: 0 }, 'external')
    void nextTick(() => {
      updateActiveLine()
      ctx.scheduleLayout()
    })
  }

  return {
    value,
    activeLine,
    lineCount,
    canUndo,
    canRedo,
    getSelectionInfo,
    updateActiveLine,
    applyEdit,
    recordTyping,
    handleViewInput,
    loadDocument,
    refreshViewText,
    resetViewSelection,
    undo,
    redo,
    syncExternal
  }
}
