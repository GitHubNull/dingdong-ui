import { computed, ref, type Ref } from 'vue'
import type { CodeEditorHexFormat, CodeEditorMenuApi, CodeEditorMenuContext, CodeEditorMenuItem } from '../../types/form'
import { decodeBase64, decodeUrl, encodeBase64, encodeUrl } from './encode'
import { decodeHexText, encodeHexText, swapCaseText, toTitleCaseText } from './textTransforms'
import { HIGHLIGHT_COLORS } from './highlightRanges'
import type { EditorSelectionInfo } from './useEditorDocument'

export interface EditorMenuContext {
  value: () => string
  getSelectionInfo: () => EditorSelectionInfo
  applyEdit: (nextValue: string, start?: number, end?: number, kind?: string) => void
  insertText: (text: string) => void
  copyText: (text: string) => Promise<void>
  paste: () => void
  cut: () => void
  selectAll: () => void
  transformSelection: (transform: (text: string) => string) => void
  undo: () => void
  redo: () => void
  canUndo: Ref<boolean>
  canRedo: Ref<boolean>
  isDisabled: () => boolean
  isReadonly: () => boolean
  customMenu: () => CodeEditorMenuItem[] | undefined
  extraMenu: () => CodeEditorMenuItem[] | undefined
  shortcutLabels: () => { undo: string; redo: string; search: string; replace: string; toUpperCase?: string; toLowerCase?: string }
  hexFormat?: () => CodeEditorHexFormat
  highlightSelection: (color: string) => void
  removeHighlight: () => void
  hasHighlight: () => boolean
  t: (key: string) => string
  focusTextarea: () => void
}

export function useEditorMenu(ctx: EditorMenuContext) {
  const menuOpen = ref(false)
  const menuX = ref(0)
  const menuY = ref(0)
  const qrTarget = ref<string | null>(null)
  const menuContext = ref<CodeEditorMenuContext>({
    value: '',
    selection: '',
    selectionStart: 0,
    selectionEnd: 0,
    line: 1,
    hasSelection: false
  })

  function openContextMenu(event: MouseEvent): void {
    const info = ctx.getSelectionInfo()
    const line = ctx.value().slice(0, info.start).split('\n').length
    menuContext.value = {
      value: ctx.value(),
      selection: info.text,
      selectionStart: info.start,
      selectionEnd: info.end,
      line,
      hasSelection: info.text.length > 0
    }
    menuX.value = event.clientX
    menuY.value = event.clientY
    menuOpen.value = true
  }

  function closeContextMenu(): void {
    menuOpen.value = false
  }

  function openQr(text: string): void {
    qrTarget.value = text
  }

  function closeQr(): void {
    qrTarget.value = null
  }

  const menuApi: CodeEditorMenuApi = {
    getValue: () => ctx.value(),
    setValue: (nextValue, start, end) => ctx.applyEdit(nextValue, start, end, 'edit'),
    insertText: ctx.insertText,
    replaceSelection: ctx.insertText,
    copy: (text?: string) => ctx.copyText(text !== undefined ? text : ctx.getSelectionInfo().text),
    openQr,
    focus: ctx.focusTextarea
  }

  function buildDefaultItems(): CodeEditorMenuItem[] {
    const hasSelection = menuContext.value.hasSelection
    const hasHighlight = ctx.hasHighlight()
    const editing = !ctx.isDisabled() && !ctx.isReadonly()
    const labels = ctx.shortcutLabels()
    return [
      { id: 'undo', label: ctx.t('ui.codeEditor.menu.undo'), icon: 'undo', shortcut: labels.undo, disabled: !editing || !ctx.canUndo.value, action: () => ctx.undo() },
      { id: 'redo', label: ctx.t('ui.codeEditor.menu.redo'), icon: 'redo', shortcut: labels.redo, disabled: !editing || !ctx.canRedo.value, action: () => ctx.redo() },
      { divider: true },
      { id: 'cut', label: ctx.t('ui.codeEditor.menu.cut'), icon: 'cut', shortcut: 'Ctrl+X', disabled: !editing || !hasSelection, action: () => ctx.cut() },
      { id: 'copy', label: ctx.t('ui.codeEditor.menu.copy'), icon: 'copy', shortcut: 'Ctrl+C', disabled: !hasSelection, action: () => { const info = ctx.getSelectionInfo(); if (info.text) void ctx.copyText(info.text) } },
      { id: 'paste', label: ctx.t('ui.codeEditor.menu.paste'), icon: 'paste', shortcut: 'Ctrl+V', disabled: !editing, action: () => ctx.paste() },
      { id: 'select-all', label: ctx.t('ui.codeEditor.menu.selectAll'), icon: 'selectAll', shortcut: 'Ctrl+A', action: () => ctx.selectAll() },
      { divider: true },
      {
        id: 'encode',
        label: ctx.t('ui.codeEditor.menu.encode'),
        icon: 'code',
        disabled: !hasSelection || !editing,
        children: [
          { id: 'base64-encode', label: ctx.t('ui.codeEditor.menu.base64Encode'), action: () => ctx.transformSelection(encodeBase64) },
          { id: 'base64-decode', label: ctx.t('ui.codeEditor.menu.base64Decode'), action: () => ctx.transformSelection(decodeBase64) },
          { divider: true },
          { id: 'url-encode', label: ctx.t('ui.codeEditor.menu.urlEncode'), action: () => ctx.transformSelection(encodeUrl) },
          { id: 'url-decode', label: ctx.t('ui.codeEditor.menu.urlDecode'), action: () => ctx.transformSelection(decodeUrl) },
          { divider: true },
          {
            id: 'hex-encode',
            label: ctx.t('ui.codeEditor.menu.hexEncode'),
            children: [
              { id: 'hex-encode-configured', label: ctx.t('ui.codeEditor.menu.hexConfigured'), action: () => ctx.transformSelection(text => encodeHexText(text, ctx.hexFormat?.() ?? {})) },
              { id: 'hex-encode-0x-space', label: '0xff 0x01', action: () => ctx.transformSelection(text => encodeHexText(text, { prefix: '0x', separator: ' ' })) },
              { id: 'hex-encode-0x-comma', label: '0xff,0x01', action: () => ctx.transformSelection(text => encodeHexText(text, { prefix: '0x', separator: ',' })) },
              { id: 'hex-encode-plain-space', label: 'ff 01', action: () => ctx.transformSelection(text => encodeHexText(text, { prefix: '', separator: ' ' })) },
              { id: 'hex-encode-plain-comma', label: 'ff,01', action: () => ctx.transformSelection(text => encodeHexText(text, { prefix: '', separator: ',' })) },
              { id: 'hex-encode-plain-compact', label: 'ff01', action: () => ctx.transformSelection(text => encodeHexText(text, { prefix: '', separator: '' })) }
            ]
          },
          { id: 'hex-decode', label: ctx.t('ui.codeEditor.menu.hexDecode'), action: () => ctx.transformSelection(decodeHexText) }
        ]
      },
      {
        id: 'case',
        label: ctx.t('ui.codeEditor.menu.caseMenu'),
        icon: 'code',
        disabled: !hasSelection || !editing,
        children: [
          { id: 'case-upper', label: ctx.t('ui.codeEditor.menu.toUpperCase'), shortcut: labels.toUpperCase, action: () => ctx.transformSelection(text => text.toUpperCase()) },
          { id: 'case-lower', label: ctx.t('ui.codeEditor.menu.toLowerCase'), shortcut: labels.toLowerCase, action: () => ctx.transformSelection(text => text.toLowerCase()) },
          { id: 'case-title', label: ctx.t('ui.codeEditor.menu.toTitleCase'), action: () => ctx.transformSelection(toTitleCaseText) },
          { id: 'case-swap', label: ctx.t('ui.codeEditor.menu.swapCase'), action: () => ctx.transformSelection(swapCaseText) }
        ]
      },
      {
        id: 'highlight',
        label: ctx.t('ui.codeEditor.menu.highlightSelection'),
        icon: 'palette',
        disabled: !hasSelection && !hasHighlight,
        children: [
          ...HIGHLIGHT_COLORS.map(color => ({
            id: `highlight-${color.key}`,
            label: ctx.t(`ui.codeEditor.highlightColors.${color.key}`),
            disabled: !hasSelection,
            action: () => ctx.highlightSelection(color.value)
          })),
          { divider: true },
          { id: 'highlight-remove', label: ctx.t('ui.codeEditor.menu.removeHighlight'), disabled: !hasHighlight, action: () => ctx.removeHighlight() }
        ]
      },
      { id: 'qr', label: ctx.t('ui.codeEditor.menu.qrCode'), icon: 'qr', disabled: !hasSelection, action: () => openQr(ctx.getSelectionInfo().text) }
    ]
  }

  const menuItems = computed<CodeEditorMenuItem[]>(() => {
    const custom = ctx.customMenu()
    if (custom) return custom
    const items = buildDefaultItems()
    const extra = ctx.extraMenu()
    if (extra && extra.length) return [...items, { divider: true }, ...extra]
    return items
  })

  return { menuOpen, menuX, menuY, menuContext, menuItems, menuApi, openContextMenu, closeContextMenu, qrTarget, closeQr }
}
