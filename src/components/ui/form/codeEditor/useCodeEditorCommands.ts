import type { ComputedRef, Ref } from 'vue'
import type { CodeEditorHexFormat, CodeEditorMenuItem, CodeEditorShortcuts } from '../../types/form'
import { deleteLines, moveLines } from './lineOps'
import { useEditorClipboard } from './useEditorClipboard'
import { useEditorKeyboard } from './useEditorKeyboard'
import { useEditorMenu } from './useEditorMenu'
import type { EditorSelectionInfo } from './useEditorDocument'

export interface CodeEditorCommandsContext {
  value: Ref<string>
  getSelectionInfo: () => EditorSelectionInfo
  applyEdit: (nextValue: string, start?: number, end?: number, kind?: string) => void
  undo: () => void
  redo: () => void
  canUndo: Ref<boolean>
  canRedo: Ref<boolean>
  canEdit: () => boolean
  focusTextarea: () => void
  textareaRef: Ref<HTMLTextAreaElement | undefined>
  openSearchWithFocus: (focus: 'search' | 'replace') => void
  getTabSize: () => number
  zoomIn: () => void
  zoomOut: () => void
  shortcutLabels: ComputedRef<{ undo: string; redo: string; search: string; replace: string; toUpperCase?: string; toLowerCase?: string }>
  shortcutSpecs: ComputedRef<Required<CodeEditorShortcuts>>
  hexFormat: () => CodeEditorHexFormat | undefined
  customMenu: () => CodeEditorMenuItem[] | undefined
  extraMenu: () => CodeEditorMenuItem[] | undefined
  isDisabled: () => boolean
  isReadonly: () => boolean
  addSelectionHighlight: (start: number, end: number, color: string) => void
  removeHighlightInRange: (start: number, end: number) => void
  hasHighlightAt: (start: number, end: number) => boolean
  emitCopy: (text: string) => void
  reportError: (message: string) => void
  t: (key: string) => string
}

export function useCodeEditorCommands(ctx: CodeEditorCommandsContext) {
  const selectAllTextarea = (): void => {
    const el = ctx.textareaRef.value
    if (!el) return
    el.focus()
    el.select()
  }

  const clipboard = useEditorClipboard({
    value: () => ctx.value.value,
    getSelectionInfo: ctx.getSelectionInfo,
    applyEdit: ctx.applyEdit,
    canEdit: ctx.canEdit,
    focusTextarea: ctx.focusTextarea,
    selectAllTextarea: () => { selectAllTextarea() },
    emitCopy: text => ctx.emitCopy(text),
    reportError: ctx.reportError,
    transformErrorMessage: () => ctx.t('ui.codeEditor.transformError'),
    clipboardErrorMessage: () => ctx.t('ui.codeEditor.clipboardError')
  })

  const menu = useEditorMenu({
    value: () => ctx.value.value,
    getSelectionInfo: ctx.getSelectionInfo,
    applyEdit: ctx.applyEdit,
    insertText: text => clipboard.insertText(text),
    copyText: text => clipboard.copyText(text),
    paste: () => { void clipboard.pasteFromClipboard() },
    cut: () => clipboard.cutSelection(),
    selectAll: () => clipboard.selectAll(),
    transformSelection: transform => clipboard.transformSelection(transform),
    undo: ctx.undo,
    redo: ctx.redo,
    canUndo: ctx.canUndo,
    canRedo: ctx.canRedo,
    isDisabled: ctx.isDisabled,
    isReadonly: ctx.isReadonly,
    customMenu: ctx.customMenu,
    extraMenu: ctx.extraMenu,
    shortcutLabels: () => ctx.shortcutLabels.value,
    hexFormat: () => ctx.hexFormat() ?? {},
    highlightSelection: color => { const info = ctx.getSelectionInfo(); if (info.text) ctx.addSelectionHighlight(info.start, info.end, color) },
    removeHighlight: () => { const info = ctx.getSelectionInfo(); ctx.removeHighlightInRange(info.start, info.end) },
    hasHighlight: () => { const info = ctx.getSelectionInfo(); return ctx.hasHighlightAt(info.start, info.end) },
    t: key => ctx.t(key),
    focusTextarea: ctx.focusTextarea
  })

  function moveCurrentLine(direction: -1 | 1): void {
    if (!ctx.canEdit()) return
    const info = ctx.getSelectionInfo()
    const result = moveLines(ctx.value.value, info.start, info.end, direction)
    if (result) ctx.applyEdit(result.value, result.selectionStart, result.selectionEnd, 'edit')
  }

  function deleteCurrentLine(): void {
    if (!ctx.canEdit()) return
    const info = ctx.getSelectionInfo()
    const result = deleteLines(ctx.value.value, info.start, info.end)
    if (result) ctx.applyEdit(result.value, result.selectionStart, result.selectionEnd, 'edit')
  }

  const { handleKeydown, handleWheel } = useEditorKeyboard({
    textareaRef: ctx.textareaRef,
    value: () => ctx.value.value,
    applyEdit: ctx.applyEdit,
    undo: ctx.undo,
    redo: ctx.redo,
    openSearch: ctx.openSearchWithFocus,
    moveLineUp: () => moveCurrentLine(-1),
    moveLineDown: () => moveCurrentLine(1),
    deleteLine: deleteCurrentLine,
    zoomIn: ctx.zoomIn,
    zoomOut: ctx.zoomOut,
    getTabSize: ctx.getTabSize,
    toUpperCase: () => clipboard.transformSelection(text => text.toUpperCase()),
    toLowerCase: () => clipboard.transformSelection(text => text.toLowerCase()),
    insertTab: () => {
      const info = ctx.getSelectionInfo()
      const spaces = ' '.repeat(ctx.getTabSize())
      ctx.applyEdit(ctx.value.value.slice(0, info.start) + spaces + ctx.value.value.slice(info.end), info.start + spaces.length, info.start + spaces.length, 'edit')
    },
    getSelectionInfo: () => { const info = ctx.getSelectionInfo(); return { start: info.start, end: info.end } },
    isDisabled: ctx.isDisabled,
    isReadonly: ctx.isReadonly,
    shortcutSpecs: ctx.shortcutSpecs
  })

  return { clipboard, menu, handleKeydown, handleWheel, selectAllTextarea }
}
