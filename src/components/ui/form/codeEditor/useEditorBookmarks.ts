import { ref, watch, type Ref } from 'vue'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../types/form'
import { DEFAULT_BOOKMARK_COLOR, DEFAULT_BOOKMARK_ICON, normalizeBookmarkIcon } from './bookmarkPresets'

export interface EditorBookmarkEditorState {
  line: number
  note: string
  hasBookmark: boolean
  icon?: CodeEditorBookmarkIcon
  color?: string
  defaultIcon: CodeEditorBookmarkIcon
  defaultColor: string
  position: { left: number; top: number }
}

export interface BookmarkSavePayload {
  note: string
  icon?: CodeEditorBookmarkIcon
  color?: string
}

export interface EditorBookmarksContext {
  propsBookmarks: () => CodeEditorBookmark[] | undefined
  emitBookmarks: (bookmarks: CodeEditorBookmark[]) => void
  rootRef: Ref<HTMLElement | undefined>
  getDefaultIcon: () => CodeEditorBookmarkIcon
  getDefaultColor: () => string
}

export function useEditorBookmarks(ctx: EditorBookmarksContext) {
  const localBookmarks = ref<CodeEditorBookmark[]>([...(ctx.propsBookmarks() || [])])
  const bookmarkEditor = ref<EditorBookmarkEditorState | null>(null)

  watch(ctx.propsBookmarks, list => {
    if (list) localBookmarks.value = [...list]
  }, { deep: true })

  function commit(next: CodeEditorBookmark[]): void {
    localBookmarks.value = next
    ctx.emitBookmarks(next)
  }

  function onBookmarkClick(line: number, event: MouseEvent): void {
    const existing = localBookmarks.value.find(bookmark => bookmark.line === line)
    if (!existing) {
      commit([...localBookmarks.value, { line }].sort((a, b) => a.line - b.line))
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    const rootRect = ctx.rootRef.value?.getBoundingClientRect()
    const rootWidth = rootRect?.width || 320
    const rootHeight = rootRect?.height || 240
    let left = rect.right - (rootRect?.left || 0) + 6
    let top = rect.top - (rootRect?.top || 0)
    left = Math.max(4, Math.min(left, rootWidth - 248))
    top = Math.max(4, Math.min(top, rootHeight - 188))
    bookmarkEditor.value = {
      line,
      note: existing?.note || '',
      hasBookmark: !!existing,
      icon: existing?.icon,
      color: existing?.color,
      defaultIcon: normalizeBookmarkIcon(ctx.getDefaultIcon()),
      defaultColor: ctx.getDefaultColor() || DEFAULT_BOOKMARK_COLOR,
      position: { left, top }
    }
  }

  function saveNote(payload: BookmarkSavePayload): void {
    const editor = bookmarkEditor.value
    if (!editor) return
    const next: CodeEditorBookmark = { line: editor.line }
    const note = payload.note.trim()
    if (note) next.note = note
    if (payload.icon) next.icon = payload.icon
    if (payload.color) next.color = payload.color
    const exists = localBookmarks.value.some(bookmark => bookmark.line === editor.line)
    if (exists) {
      commit(localBookmarks.value.map(bookmark => (bookmark.line === editor.line ? next : bookmark)))
    } else {
      commit([...localBookmarks.value, next].sort((a, b) => a.line - b.line))
    }
    bookmarkEditor.value = null
  }

  function remove(): void {
    const editor = bookmarkEditor.value
    if (!editor) return
    commit(localBookmarks.value.filter(bookmark => bookmark.line !== editor.line))
    bookmarkEditor.value = null
  }

  function close(): void {
    bookmarkEditor.value = null
  }

  return { localBookmarks, bookmarkEditor, onBookmarkClick, saveNote, remove, close }
}
