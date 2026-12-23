import { computed, nextTick, ref, type Ref } from 'vue'
import { useEditorHistory, type EditorHistoryEntry } from './useEditorHistory'

export interface EditorDocumentContext {
  textareaRef: Ref<HTMLTextAreaElement | undefined>
  initialValue: string
  canEdit: () => boolean
  emitValue: (value: string) => void
  emitLineChange: (line: number) => void
  scheduleLayout: () => void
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
    const start = Math.min(el?.selectionStart ?? 0, value.value.length)
    const end = Math.min(el?.selectionEnd ?? start, value.value.length)
    return { start, end, text: value.value.slice(start, end) }
  }

  function updateActiveLine(): void {
    const input = ctx.textareaRef.value
    if (!input) return
    const caret = input.selectionDirection === 'backward' ? input.selectionStart : input.selectionEnd
    const line = input.value.slice(0, caret).split('\n').length
    if (line !== activeLine.value) {
      activeLine.value = line
      ctx.emitLineChange(line)
    }
  }

  function writeSelection(nextValue: string, start: number, end: number): void {
    void nextTick(() => {
      const el = ctx.textareaRef.value
      if (el) {
        el.value = nextValue
        el.setSelectionRange(start, end)
        updateActiveLine()
      }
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
    undo,
    redo,
    syncExternal
  }
}
