import { nextTick, ref } from 'vue'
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
      const content = await file.text()
      ctx.applyEdit(content, 0, 0, 'edit')
      ctx.emitImport({ name: file.name, content })
      void nextTick(() => ctx.focusTextarea())
    } catch {
      ctx.reportError(ctx.importErrorMessage())
    } finally {
      input.value = ''
    }
  }

  function exportCode(): void {
    const language = normalizeLanguage(ctx.language())
    const extension = language === 'text' ? 'txt' : language
    const base = ctx.exportFileName() || 'code'
    const name = base.includes('.') ? base : `${base}.${extension}`
    const content = ctx.value()
    ctx.emitExport({ name, content })
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = name
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch {
      // 无下载环境时仍通过 export 事件交付内容
    }
  }

  return { fileInputRef, triggerImport, onFileChange, exportCode }
}
