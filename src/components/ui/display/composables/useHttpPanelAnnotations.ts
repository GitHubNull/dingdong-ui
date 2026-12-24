import { computed, watch, type Ref } from 'vue'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../types/form'
import { DEFAULT_BOOKMARK_COLOR, DEFAULT_BOOKMARK_ICON } from '../../form/codeEditor/bookmarkPresets'
import type { HttpHighlightRange, HttpViewMode } from '../httpUtils/httpTypes'
import { useHttpTextAnnotations } from './useHttpTextAnnotations'

export interface HttpPanelAnnotationInput {
  rootRef: Ref<HTMLElement | undefined>
  viewRef: Ref<unknown>
  resolvedView: Ref<HttpViewMode>
  isEmpty: Ref<boolean>
  highlights: () => HttpHighlightRange[]
  bookmarks: () => CodeEditorBookmark[]
  bookmarkable: () => boolean
  highlightable: () => boolean
  bookmarkIcon: () => CodeEditorBookmarkIcon | undefined
  bookmarkColor: () => string | undefined
  emitHighlights: (next: HttpHighlightRange[]) => void
  emitBookmarks: (next: CodeEditorBookmark[]) => void
  /** 面板当前视图的展示文本（raw=原文，pretty=美化文本；可能含 CRLF），用于把 textarea LF 选区偏移换算回该视图坐标系 */
  content: () => string
}

/** LF 归一化偏移 → 展示文本（CRLF）偏移：逐字符双指针走查 */
function lfOffsetToContent(content: string, offset: number): number {
  let c = 0
  let l = 0
  while (c < content.length && l < offset) {
    if (content.charCodeAt(c) === 13 && content.charCodeAt(c + 1) === 10) {
      c += 2
      l += 1
    } else {
      c += 1
      l += 1
    }
  }
  return c
}

export function useHttpPanelAnnotations(input: HttpPanelAnnotationInput) {
  const isTextView = computed(() => input.resolvedView.value === 'raw' || input.resolvedView.value === 'pretty')
  const effectiveBookmarkable = computed(() => input.bookmarkable() && isTextView.value)
  const effectiveHighlightable = computed(() => input.highlightable() && isTextView.value && !input.isEmpty.value)

  const ann = useHttpTextAnnotations({
    rootRef: input.rootRef,
    highlightable: () => effectiveHighlightable.value,
    bookmarkable: () => effectiveBookmarkable.value,
    bookmarkIcon: () => input.bookmarkIcon() ?? DEFAULT_BOOKMARK_ICON,
    bookmarkColor: () => input.bookmarkColor() || DEFAULT_BOOKMARK_COLOR,
    propsHighlights: input.highlights,
    propsBookmarks: input.bookmarks,
    emitHighlights: input.emitHighlights,
    emitBookmarks: input.emitBookmarks,
    getView: () => input.viewRef.value as { resolveSelectionOffsets?: (s: Selection | null) => { start: number; end: number } | null } | null,
    convertEditorOffsets: (start, end) => {
      const content = input.content()
      return { start: lfOffsetToContent(content, start), end: lfOffsetToContent(content, end) }
    },
    viewTag: () => (input.resolvedView.value === 'pretty' ? 'pretty' : 'raw')
  })

  watch(input.resolvedView, v => {
    if (v !== 'raw' && v !== 'pretty') {
      ann.closePalette()
      ann.closeBookmark()
    }
  })

  function setPaletteEl(el: HTMLElement | null): void {
    ann.paletteRef.value = el ?? undefined
  }

  const viewBindings = computed(() => ({
    // 按视图记忆：仅显示在当前视图创建的标记；无 view 标记的旧数据所有文本视图兼容显示
    highlights: ann.localHighlights.value.filter(m => !m.view || m.view === input.resolvedView.value),
    bookmarks: ann.localBookmarks.value.filter(b => !b.view || b.view === input.resolvedView.value),
    bookmarkable: effectiveBookmarkable.value,
    bookmarkIcon: input.bookmarkIcon() ?? DEFAULT_BOOKMARK_ICON,
    bookmarkColor: input.bookmarkColor() || DEFAULT_BOOKMARK_COLOR,
    onBookmarkClick: ann.onGutterBookmarkClick,
    onBookmarkHover: ann.onGutterBookmarkHover,
    onBookmarkLeave: ann.hideBookmarkHover
  }))

  const overlayBindings = computed(() => ({
    palette: ann.palette.value,
    bookmarkEditor: ann.bookmarkEditor.value,
    bookmarkHover: ann.bookmarkHover.value,
    onPaletteRef: setPaletteEl,
    onApplyColor: ann.applyColor,
    onClearCurrent: ann.removeInCurrentRange,
    onClearAll: ann.clearAllHighlights,
    // 监听 update:persist 必须用带冒号键：Vue 只认编译器形式的 onUpdate:persist，onUpdatePersist 会被当非 emits 侦听丢弃
    'onUpdate:persist': ann.setPalettePersist,
    onSaveBookmark: ann.saveBookmark,
    onRemoveBookmark: ann.removeBookmark,
    onCloseBookmark: ann.closeBookmark
  }))

  return { ann, viewBindings, overlayBindings }
}
