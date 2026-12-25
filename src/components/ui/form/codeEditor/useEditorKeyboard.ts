import type { Ref } from 'vue'
import type { CodeEditorShortcuts } from '../../types/form'
import { DEFAULT_CODE_EDITOR_SHORTCUTS, matchesShortcut } from './shortcuts'

export interface EditorKeyboardContext {
  textareaRef: Ref<HTMLTextAreaElement | undefined>
  value: () => string
  applyEdit: (nextValue: string, start?: number, end?: number, kind?: string) => void
  undo: () => void
  redo: () => void
  openSearch: (focus: 'search' | 'replace') => void
  moveLineUp: () => void
  moveLineDown: () => void
  deleteLine: () => void
  zoomIn: () => void
  zoomOut: () => void
  getTabSize: () => number
  toUpperCase?: () => void
  toLowerCase?: () => void
  insertTab?: () => void
  /** 源坐标系选区读取；缺省时 Tab 兜底退回 textarea 原生坐标（CRLF 文本下会错位） */
  getSelectionInfo?: () => { start: number; end: number }
  isDisabled: () => boolean
  isReadonly: () => boolean
  shortcutSpecs: Ref<Required<CodeEditorShortcuts>>
}

export function useEditorKeyboard(ctx: EditorKeyboardContext) {
  function handleKeydown(event: KeyboardEvent): void {
    const el = ctx.textareaRef.value
    const fieldsetDisabled = !!el?.closest('fieldset[disabled]')
    const specs = ctx.shortcutSpecs.value
    const zoomInKeypad = specs.zoomIn === DEFAULT_CODE_EDITOR_SHORTCUTS.zoomIn &&
      (event.ctrlKey || event.metaKey) && event.shiftKey && event.code === 'NumpadAdd'
    const zoomOutKeypad = specs.zoomOut === DEFAULT_CODE_EDITOR_SHORTCUTS.zoomOut &&
      (event.ctrlKey || event.metaKey) && event.shiftKey && event.code === 'NumpadSubtract'
    if (matchesShortcut(event, specs.zoomIn) || zoomInKeypad) {
      event.preventDefault()
      ctx.zoomIn()
      return
    }
    if (matchesShortcut(event, specs.zoomOut) || zoomOutKeypad) {
      event.preventDefault()
      ctx.zoomOut()
      return
    }
    if (matchesShortcut(event, ctx.shortcutSpecs.value.search)) {
      event.preventDefault()
      ctx.openSearch('search')
      return
    }
    if (matchesShortcut(event, ctx.shortcutSpecs.value.replace)) {
      event.preventDefault()
      ctx.openSearch('replace')
      return
    }
    if (ctx.isDisabled() || ctx.isReadonly() || fieldsetDisabled) return
    const redoSpec = ctx.shortcutSpecs.value.redo
    const redoFallback = redoSpec === DEFAULT_CODE_EDITOR_SHORTCUTS.redo && matchesShortcut(event, 'Mod+Y')
    if (matchesShortcut(event, ctx.shortcutSpecs.value.undo)) {
      event.preventDefault()
      ctx.undo()
      return
    }
    if (matchesShortcut(event, redoSpec) || redoFallback) {
      event.preventDefault()
      ctx.redo()
      return
    }
    if (matchesShortcut(event, specs.moveLineUp)) {
      event.preventDefault()
      ctx.moveLineUp()
      return
    }
    if (matchesShortcut(event, specs.moveLineDown)) {
      event.preventDefault()
      ctx.moveLineDown()
      return
    }
    if (matchesShortcut(event, specs.deleteLine)) {
      event.preventDefault()
      ctx.deleteLine()
      return
    }
    if (matchesShortcut(event, specs.toUpperCase)) {
      event.preventDefault()
      ctx.toUpperCase?.()
      return
    }
    if (matchesShortcut(event, specs.toLowerCase)) {
      event.preventDefault()
      ctx.toLowerCase?.()
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      if (ctx.insertTab) { ctx.insertTab(); return }
      const target = event.target as HTMLTextAreaElement
      const info = ctx.getSelectionInfo?.()
      const start = info ? info.start : target.selectionStart
      const end = info ? info.end : target.selectionEnd
      const spaces = ' '.repeat(ctx.getTabSize())
      const nextValue = ctx.value().substring(0, start) + spaces + ctx.value().substring(end)
      ctx.applyEdit(nextValue, start + spaces.length, start + spaces.length, 'edit')
    }
  }

  function handleWheel(event: WheelEvent): void {
    if (!(event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    if (event.deltaY < 0) ctx.zoomIn()
    else if (event.deltaY > 0) ctx.zoomOut()
  }

  return { handleKeydown, handleWheel }
}
