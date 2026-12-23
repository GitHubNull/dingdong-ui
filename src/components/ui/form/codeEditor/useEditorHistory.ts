import { ref } from 'vue'

export interface EditorHistoryEntry {
  value: string
  start: number
  end: number
}

const COALESCE_MS = 600

export function useEditorHistory(limit = 200) {
  const stack = ref<EditorHistoryEntry[]>([])
  let index = -1
  let lastKind = ''
  let lastTime = 0
  const canUndo = ref(false)
  const canRedo = ref(false)

  const updateFlags = (): void => {
    canUndo.value = index > 0
    canRedo.value = index >= 0 && index < stack.value.length - 1
  }

  function reset(entry: EditorHistoryEntry): void {
    stack.value = [entry]
    index = 0
    lastKind = ''
    lastTime = 0
    updateFlags()
  }

  function record(entry: EditorHistoryEntry, kind = 'edit'): void {
    const now = Date.now()
    const coalesce = kind === 'input' && lastKind === 'input' && now - lastTime < COALESCE_MS && index >= 0
    if (coalesce) {
      stack.value[index] = entry
    } else {
      const next = stack.value.slice(0, index + 1)
      next.push(entry)
      if (next.length > limit) next.shift()
      stack.value = next
      index = next.length - 1
    }
    lastKind = kind
    lastTime = now
    updateFlags()
  }

  function undo(): EditorHistoryEntry | null {
    if (index <= 0) return null
    index--
    lastKind = ''
    updateFlags()
    return stack.value[index]
  }

  function redo(): EditorHistoryEntry | null {
    if (index < 0 || index >= stack.value.length - 1) return null
    index++
    lastKind = ''
    updateFlags()
    return stack.value[index]
  }

  function current(): EditorHistoryEntry | null {
    return stack.value[index] || null
  }

  return { canUndo, canRedo, reset, record, undo, redo, current }
}
