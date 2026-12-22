import type { HttpMessageKind } from './httpTypes'

/** 导出内置兜底：把报文文本作为 .txt 下载（不依赖宿主） */
export function downloadTextFile(kind: HttpMessageKind, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${kind}-${new Date().toISOString().replace(/[:.]/g, '-')}.txt`
  a.click()
  URL.revokeObjectURL(url)
}
