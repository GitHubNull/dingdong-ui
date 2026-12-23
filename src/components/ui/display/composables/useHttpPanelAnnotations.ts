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
    getView: () => input.viewRef.value as { resolveSelectionOffsets?: (s: Selection | null) => { start: number; end: number } | null } | null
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
    highlights: ann.localHighlights.value,
    bookmarks: ann.localBookmarks.value,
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
    onSaveBookmark: ann.saveBookmark,
    onRemoveBookmark: ann.removeBookmark,
    onCloseBookmark: ann.closeBookmark
  }))

  return { ann, viewBindings, overlayBindings }
}
