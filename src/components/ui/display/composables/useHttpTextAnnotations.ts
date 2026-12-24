import { onUnmounted, ref, watch, type Ref } from 'vue'
import type { CodeEditorBookmark, CodeEditorBookmarkIcon } from '../../types/form'
import { useEditorHighlights } from '../../form/codeEditor/useEditorHighlights'
import { useEditorBookmarks, type BookmarkSavePayload } from '../../form/codeEditor/useEditorBookmarks'
import { useEditorBookmarkHover } from '../../form/codeEditor/useEditorBookmarkHover'
import { DEFAULT_BOOKMARK_COLOR, DEFAULT_BOOKMARK_ICON } from '../../form/codeEditor/bookmarkPresets'
import { isPrintableSelection } from '../httpUtils/httpTextHighlight'
import type { HttpHighlightRange } from '../httpUtils/httpTypes'

export interface HttpHighlightPaletteState {
  visible: boolean
  left: number
  top: number
  start: number
  end: number
  hasHighlight: boolean
  /** 永久标记开关（写入工程持久化）；关闭 = 一次性（仅会话内存） */
  persist: boolean
}

export interface HttpViewAnnotationHandle {
  resolveSelectionOffsets?: (selection: Selection | null) => { start: number; end: number } | null
  /** 把 textarea 选区偏移（CRLF→LF 归一化坐标系）换算回当前视图展示文本坐标系 */
  convertEditorOffsets?: (start: number, end: number) => { start: number; end: number }
}

export interface HttpTextAnnotationsOptions {
  rootRef: Ref<HTMLElement | undefined>
  highlightable: () => boolean
  bookmarkable: () => boolean
  bookmarkIcon: () => CodeEditorBookmarkIcon
  bookmarkColor: () => string
  propsHighlights: () => HttpHighlightRange[] | undefined
  propsBookmarks: () => CodeEditorBookmark[] | undefined
  emitHighlights: (next: HttpHighlightRange[]) => void
  emitBookmarks: (next: CodeEditorBookmark[]) => void
  getView: () => HttpViewAnnotationHandle | undefined | null
  /** textarea 选区偏移（LF 归一化坐标系）→ 当前视图展示文本坐标系（宿主直接提供，避免依赖视图实例引用） */
  convertEditorOffsets?: (start: number, end: number) => { start: number; end: number }
  /** 新建标记时标注的所在视图（raw/pretty），用于按视图记忆恢复 */
  viewTag?: () => 'raw' | 'pretty' | undefined
}

const PALETTE_WIDTH = 232
const PALETTE_HEIGHT = 112

export function useHttpTextAnnotations(ctx: HttpTextAnnotationsOptions) {
  const highlightsCtl = useEditorHighlights({
    propsHighlights: ctx.propsHighlights,
    emitHighlights: next => ctx.emitHighlights(next.map(r => ({ ...r })))
  })

  /** 永久标记选择跨色板/备注弹窗开合记忆（会话级），默认一次性 */
  let persistChoice = false

  const bookmarksCtl = useEditorBookmarks({
    propsBookmarks: ctx.propsBookmarks,
    emitBookmarks: ctx.emitBookmarks,
    rootRef: ctx.rootRef,
    getDefaultIcon: ctx.bookmarkIcon,
    getDefaultColor: ctx.bookmarkColor,
    getViewTag: ctx.viewTag,
    getPersistDefault: () => persistChoice
  })

  const hoverCtl = useEditorBookmarkHover({
    getBookmarks: () => bookmarksCtl.localBookmarks.value,
    getDefaultIcon: ctx.bookmarkIcon,
    getDefaultColor: ctx.bookmarkColor,
    rootRef: ctx.rootRef
  })

  const palette = ref<HttpHighlightPaletteState>({ visible: false, left: 0, top: 0, start: 0, end: 0, hasHighlight: false, persist: false })
  const paletteRef = ref<HTMLElement>()
  let pointerPos = { x: 0, y: 0 }

  function setPalettePersist(value: boolean): void {
    persistChoice = value
    if (palette.value.visible) palette.value = { ...palette.value, persist: value }
  }

  function closePalette(): void {
    if (palette.value.visible) palette.value = { ...palette.value, visible: false }
  }

  function clampPosition(left: number, top: number): { left: number; top: number } {
    const rootRect = ctx.rootRef.value?.getBoundingClientRect()
    const rootWidth = rootRect?.width || 640
    const rootHeight = rootRect?.height || 480
    return {
      left: Math.max(4, Math.min(left, Math.max(4, rootWidth - PALETTE_WIDTH))),
      top: Math.max(4, Math.min(top, Math.max(4, rootHeight - PALETTE_HEIGHT)))
    }
  }

  function selectionFromTextarea(): { start: number; end: number; text: string } | null {
    const ta = ctx.rootRef.value?.querySelector<HTMLTextAreaElement>('[data-testid="g-http-editor"]')
    if (!ta || ta.selectionStart === ta.selectionEnd) return null
    const start = ta.selectionStart
    const end = ta.selectionEnd
    // textarea.value 把 CRLF 归一化为 LF，选区偏移须换算回当前视图展示文本坐标系再存高亮范围
    const converted = ctx.convertEditorOffsets?.(start, end) ?? ctx.getView()?.convertEditorOffsets?.(start, end)
    return { start: converted?.start ?? start, end: converted?.end ?? end, text: ta.value.slice(start, end) }
  }

  function selectionFromDom(): { start: number; end: number; text: string; rect?: DOMRect } | null {
    if (typeof window === 'undefined' || typeof window.getSelection !== 'function') return null
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null
    const range = ctx.getView()?.resolveSelectionOffsets?.(sel)
    if (!range || range.end <= range.start) return null
    const text = sel.toString()
    const rect = sel.getRangeAt(0).getBoundingClientRect()
    return { ...range, text, rect: rect && (rect.width || rect.height) ? rect : undefined }
  }

  function checkSelection(): void {
    if (!ctx.highlightable() || bookmarksCtl.bookmarkEditor.value) {
      closePalette()
      return
    }
    const found: { start: number; end: number; text: string; rect?: DOMRect } | null = selectionFromTextarea() ?? selectionFromDom()
    if (!found || !isPrintableSelection(found.text)) {
      closePalette()
      return
    }
    const rootRect = ctx.rootRef.value?.getBoundingClientRect()
    let left = pointerPos.x - (rootRect?.left ?? 0)
    let top = pointerPos.y - (rootRect?.top ?? 0) + 12
    if (found.rect) {
      left = found.rect.left - (rootRect?.left ?? 0) + found.rect.width / 2 - PALETTE_WIDTH / 2
      top = found.rect.bottom - (rootRect?.top ?? 0) + 6
    } else if (!pointerPos.x && !pointerPos.y) {
      left = 16
      top = 32
    }
    const pos = clampPosition(left, top)
    palette.value = {
      visible: true,
      ...pos,
      start: found.start,
      end: found.end,
      hasHighlight: highlightsCtl.hasHighlightAt(found.start, found.end),
      persist: persistChoice
    }
  }

  function onContentMouseup(event: MouseEvent): void {
    pointerPos = { x: event.clientX, y: event.clientY }
    checkSelection()
  }

  function onContentKeyup(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      closePalette()
      return
    }
    checkSelection()
  }

  function onDocumentMousedown(event: MouseEvent): void {
    const target = event.target as Node | null
    if (paletteRef.value && target && paletteRef.value.contains(target)) return
    closePalette()
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('mousedown', onDocumentMousedown)
  }
  onUnmounted(() => {
    if (typeof document !== 'undefined') document.removeEventListener('mousedown', onDocumentMousedown)
  })

  watch(ctx.highlightable, ok => {
    if (!ok) closePalette()
  })

  function clearNativeSelection(): void {
    if (typeof window !== 'undefined' && typeof window.getSelection === 'function') {
      window.getSelection()?.removeAllRanges()
    }
  }

  function applyColor(color: string): void {
    if (!palette.value.visible) return
    highlightsCtl.addSelectionHighlight(palette.value.start, palette.value.end, color, {
      persist: palette.value.persist,
      view: ctx.viewTag?.()
    })
    clearNativeSelection()
    closePalette()
  }

  function removeInCurrentRange(): void {
    if (!palette.value.visible) return
    highlightsCtl.removeInRange(palette.value.start, palette.value.end)
    clearNativeSelection()
    closePalette()
  }

  function clearAllHighlights(): void {
    highlightsCtl.localHighlights.value = []
    ctx.emitHighlights([])
    closePalette()
  }

  function onGutterBookmarkClick(line: number, event: MouseEvent): void {
    if (!ctx.bookmarkable()) return
    hoverCtl.hide()
    bookmarksCtl.onBookmarkClick(line, event)
  }

  function onGutterBookmarkHover(line: number, event: Event): void {
    if (!ctx.bookmarkable()) return
    hoverCtl.show(line, event)
  }

  function openBookmarkAt(line: number): void {
    if (!ctx.bookmarkable() || !Number.isFinite(line) || line < 1) return
    const gutter = ctx.rootRef.value?.querySelector<HTMLElement>(`.g-http-view__row[data-line="${line}"] .g-http-view__gutter`)
      ?? ctx.rootRef.value ?? null
    if (!gutter) return
    bookmarksCtl.onBookmarkClick(line, { currentTarget: gutter } as unknown as MouseEvent)
  }

  function saveBookmark(payload: BookmarkSavePayload): void {
    persistChoice = payload.persist === true
    bookmarksCtl.saveNote(payload)
  }

  function removeBookmark(): void {
    bookmarksCtl.remove()
  }

  return {
    localHighlights: highlightsCtl.localHighlights,
    localBookmarks: bookmarksCtl.localBookmarks,
    palette,
    paletteRef,
    bookmarkEditor: bookmarksCtl.bookmarkEditor,
    bookmarkHover: hoverCtl.hover,
    closePalette,
    onContentMouseup,
    onContentKeyup,
    applyColor,
    removeInCurrentRange,
    clearAllHighlights,
    setPalettePersist,
    onGutterBookmarkClick,
    onGutterBookmarkHover,
    hideBookmarkHover: hoverCtl.hide,
    openBookmarkAt,
    saveBookmark,
    removeBookmark,
    closeBookmark: bookmarksCtl.close,
    defaultBookmarkIcon: () => ctx.bookmarkIcon() || DEFAULT_BOOKMARK_ICON,
    defaultBookmarkColor: () => ctx.bookmarkColor() || DEFAULT_BOOKMARK_COLOR
  }
}
