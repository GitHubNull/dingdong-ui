import { nextTick, ref } from 'vue'
import type { CodeEditorFileEncoding, CodeEditorOpenEncoding } from '../../types/form'
import { decodeFileContent, encodeFileContent } from './fileEncoding'
import { normalizeLanguage } from './highlight'

export interface EditorIOContext {
  value: () => string
  language: () => string
  exportFileName: () => string
  canEdit: () => boolean
  applyEdit: (nextValue: string, start?: number, end?: number, kind?: string) => void
  focusTextarea: () => void
  emitImport: (payload: { name: string; content: string }) => void
  emitExport: (payload: { name: string; content: string }) => void
  reportError: (message: string) => void
  importErrorMessage: () => string
  openEncoding?: () => CodeEditorOpenEncoding
  saveEncoding?: () => CodeEditorFileEncoding
  /** 多标签开启时由宿主接管打开文件（新建标签），返回 true 表示已处理 */
  handleOpenedFile?: (name: string, content: string) => boolean
  emitSaveAs?: (payload: { name: string; content: string; encoding: CodeEditorFileEncoding; bytes: Uint8Array }) => void
  emitOpenFile?: (payload: { name: string; content: string; encoding: CodeEditorOpenEncoding }) => void
}

export function useEditorIO(ctx: EditorIOContext) {
  const fileInputRef = ref<HTMLInputElement>()

  function triggerImport(): void {
    if (!ctx.canEdit()) return
    fileInputRef.value?.click()
  }

  async function onFileChange(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    try {
      const encoding = ctx.openEncoding?.() ?? 'utf-8'
      const content = await decodeFileContent(file, encoding)
      if (!ctx.handleOpenedFile?.(file.name, content)) {
        ctx.applyEdit(content, 0, 0, 'edit')
      }
      ctx.emitImport({ name: file.name, content })
      ctx.emitOpenFile?.({ name: file.name, content, encoding })
      void nextTick(() => ctx.focusTextarea())
    } catch {
      ctx.reportError(ctx.importErrorMessage())
    } finally {
      input.value = ''
    }
  }

  function exportCode(encodingOverride?: CodeEditorFileEncoding): void {
    const language = normalizeLanguage(ctx.language())
    const extension = language === 'text' ? 'txt' : language
    const base = ctx.exportFileName() || 'code'
    const name = base.includes('.') ? base : `${base}.${extension}`
    const content = ctx.value()
    const encoding = encodingOverride || ctx.saveEncoding?.() || 'utf-8'
    const bytes = encodeFileContent(content, encoding)
    ctx.emitExport({ name, content })
    ctx.emitSaveAs?.({ name, content, encoding, bytes })
    try {
      const blob = new Blob([bytes], { type: 'application/octet-stream' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = name
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch {
      // 无下载环境时仍通过 export / save-as 事件交付内容
    }
  }

  return { fileInputRef, triggerImport, onFileChange, exportCode }
}
