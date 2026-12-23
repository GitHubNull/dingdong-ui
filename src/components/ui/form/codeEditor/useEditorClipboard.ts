import { nextTick } from 'vue'
import type { EditorSelectionInfo } from './useEditorDocument'

export interface EditorClipboardContext {
  value: () => string
  getSelectionInfo: () => EditorSelectionInfo
  applyEdit: (nextValue: string, start?: number, end?: number, kind?: string) => void
  canEdit: () => boolean
  focusTextarea: () => void
  selectAllTextarea: () => void
  emitCopy: (text: string) => void
  reportError: (message: string) => void
  transformErrorMessage: () => string
  clipboardErrorMessage: () => string
}

export function useEditorClipboard(ctx: EditorClipboardContext) {
  function fallbackCopy(text: string): void {
    if (typeof document === 'undefined' || typeof document.execCommand !== 'function') throw new Error('copy-failed')
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    if (!ok) throw new Error('copy-failed')
  }

  async function copyText(text: string): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
      else fallbackCopy(text)
      ctx.emitCopy(text)
    } catch {
      try {
        fallbackCopy(text)
        ctx.emitCopy(text)
      } catch {
        ctx.reportError(ctx.clipboardErrorMessage())
      }
    }
  }

  function insertText(text: string): void {
    const info = ctx.getSelectionInfo()
    const nextValue = ctx.value().slice(0, info.start) + text + ctx.value().slice(info.end)
    const caret = info.start + text.length
    ctx.applyEdit(nextValue, caret, caret, 'edit')
    void nextTick(() => ctx.focusTextarea())
  }

  async function pasteFromClipboard(): Promise<void> {
    if (!ctx.canEdit()) return
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.readText) throw new Error('no-clipboard')
      const text = await navigator.clipboard.readText()
      insertText(text)
    } catch {
      ctx.reportError(ctx.clipboardErrorMessage())
    }
  }

  function cutSelection(): void {
    if (!ctx.canEdit()) return
    const info = ctx.getSelectionInfo()
    if (!info.text) return
    void copyText(info.text)
    insertText('')
  }

  function selectAll(): void {
    ctx.selectAllTextarea()
  }

  function copyAll(): void {
    void copyText(ctx.value())
  }

  function copyLine(line: number): void {
    const text = ctx.value().split('\n')[line - 1] ?? ''
    void copyText(text)
  }

  function transformSelection(transform: (text: string) => string): void {
    const info = ctx.getSelectionInfo()
    if (!info.text) return
    let next: string
    try {
      next = transform(info.text)
    } catch {
      ctx.reportError(ctx.transformErrorMessage())
      return
    }
    const nextValue = ctx.value().slice(0, info.start) + next + ctx.value().slice(info.end)
    ctx.applyEdit(nextValue, info.start, info.start + next.length, 'edit')
  }

  return {
    copyText,
    insertText,
    pasteFromClipboard,
    cutSelection,
    selectAll,
    copyAll,
    copyLine,
    transformSelection
  }
}
