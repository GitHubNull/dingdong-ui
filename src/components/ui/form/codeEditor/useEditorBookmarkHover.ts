import { ref, type Ref } from 'vue'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../types/form'
import { normalizeBookmarkIcon } from './bookmarkPresets'

export interface BookmarkHoverState {
  line: number
  note: string
  icon: CodeEditorBookmarkIcon
  color: string
  position: { left: number; top: number }
}

export interface EditorBookmarkHoverContext {
  getBookmarks: () => CodeEditorBookmark[]
  getDefaultIcon: () => CodeEditorBookmarkIcon
  getDefaultColor: () => string
  rootRef: Ref<HTMLElement | undefined>
}

export function useEditorBookmarkHover(ctx: EditorBookmarkHoverContext) {
  const hover = ref<BookmarkHoverState | null>(null)

  function hide(): void {
    if (hover.value) hover.value = null
  }

  function show(line: number, event: Event): void {
    const existing = ctx.getBookmarks().find(bookmark => bookmark.line === line)
    if (!existing) {
      hide()
      return
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    const rootRect = ctx.rootRef.value?.getBoundingClientRect()
    const rootWidth = rootRect?.width || 320
    const rootHeight = rootRect?.height || 240
    let left = rect.right - (rootRect?.left || 0) + 8
    let top = rect.top - (rootRect?.top || 0)
    left = Math.max(4, Math.min(left, rootWidth - 228))
    top = Math.max(4, Math.min(top, rootHeight - 104))
    hover.value = {
      line,
      note: existing.note || '',
      icon: normalizeBookmarkIcon(existing.icon || ctx.getDefaultIcon()),
      color: existing.color || ctx.getDefaultColor(),
      position: { left, top }
    }
  }

  return { hover, show, hide }
}
