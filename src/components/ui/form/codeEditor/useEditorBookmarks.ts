import { ref, watch, type Ref } from 'vue'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../types/form'
import { DEFAULT_BOOKMARK_COLOR, normalizeBookmarkIcon } from './bookmarkPresets'

export interface EditorBookmarkEditorState {
  line: number
  note: string
  hasBookmark: boolean
  icon?: CodeEditorBookmarkIcon
  color?: string
  /** 永久标记开关当前值（HTTP 查看器备注弹窗用） */
  persist: boolean
  /** 创建时所在视图（HTTP 查看器按视图记忆） */
  view?: 'raw' | 'pretty'
  defaultIcon: CodeEditorBookmarkIcon
  defaultColor: string
  position: { left: number; top: number }
}

export interface BookmarkSavePayload {
  note: string
  icon?: CodeEditorBookmarkIcon
  color?: string
  persist?: boolean
}

export interface EditorBookmarksContext {
  propsBookmarks: () => CodeEditorBookmark[] | undefined
  emitBookmarks: (bookmarks: CodeEditorBookmark[]) => void
  rootRef: Ref<HTMLElement | undefined>
  getDefaultIcon: () => CodeEditorBookmarkIcon
  getDefaultColor: () => string
  /** HTTP 查看器：新书签标注所在视图（raw/pretty） */
  getViewTag?: () => 'raw' | 'pretty' | undefined
  /** HTTP 查看器：永久标记开关的会话级记忆值 */
  getPersistDefault?: () => boolean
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

  /** 书签身份 = 行号 + 视图（无视图旧数据兼容匹配任意视图） */
  function findAt(line: number, view: string | undefined): CodeEditorBookmark | undefined {
    return localBookmarks.value.find(b => b.line === line && (!b.view || !view || b.view === view))
  }

  function onBookmarkClick(line: number, event: MouseEvent): void {
    const view = ctx.getViewTag?.()
    const existing = findAt(line, view)
    if (!existing) {
      commit([...localBookmarks.value, { line, ...(view ? { view } : {}) }].sort((a, b) => a.line - b.line))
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
      persist: existing?.persist ?? ctx.getPersistDefault?.() ?? false,
      view: existing?.view ?? view,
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
    if (editor.view) next.view = editor.view
    if (payload.persist) next.persist = true
    const exists = localBookmarks.value.some(b => b.line === editor.line && (!b.view || !editor.view || b.view === editor.view))
    if (exists) {
      commit(localBookmarks.value.map(b => (b.line === editor.line && (!b.view || !editor.view || b.view === editor.view) ? next : b)))
    } else {
      commit([...localBookmarks.value, next].sort((a, b) => a.line - b.line))
    }
    bookmarkEditor.value = null
  }

  function remove(): void {
    const editor = bookmarkEditor.value
    if (!editor) return
    commit(localBookmarks.value.filter(b => !(b.line === editor.line && (!b.view || !editor.view || b.view === editor.view))))
    bookmarkEditor.value = null
  }

  function close(): void {
    bookmarkEditor.value = null
  }

  return { localBookmarks, bookmarkEditor, onBookmarkClick, saveNote, remove, close }
}
