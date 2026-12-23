/** Canvas PNG 导出辅助：Blob/dataURL/下载/系统剪贴板（支持宿主 services.copyBlob 接管） */
export function canvasToDataUrl(canvas: HTMLCanvasElement): string {
  try {
    return canvas.toDataURL('image/png') || ''
  } catch {
    return ''
  }
}

export function dataUrlToBlob(dataUrl: string): Blob | null {
  const match = dataUrl.match(/^data:([^;]+)?(;base64)?,(.*)$/s)
  if (!match) return null
  const mime = match[1] || 'application/octet-stream'
  try {
    if (match[2]) {
      const binary = atob(match[3])
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      return new Blob([bytes], { type: mime })
    }
    return new Blob([decodeURIComponent(match[3])], { type: mime })
  } catch {
    return null
  }
}

export async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  if (typeof canvas.toBlob === 'function') {
    const blob = await new Promise<Blob | null>(resolve => {
      try {
        canvas.toBlob(b => resolve(b), 'image/png')
      } catch {
        resolve(null)
      }
    })
    if (blob) return blob
  }
  return dataUrlToBlob(canvasToDataUrl(canvas))
}

export function downloadBlob(blob: Blob, filename: string): void {
  if (typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function copyCanvasPng(
  canvas: HTMLCanvasElement,
  copyBlob?: (blob: Blob) => Promise<boolean> | boolean
): Promise<boolean> {
  const blob = await canvasToBlob(canvas)
  if (!blob) return false
  if (copyBlob) {
    try {
      return await copyBlob(blob)
    } catch {
      return false
    }
  }
  try {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined
    if (nav?.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      await nav.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      return true
    }
  } catch {
    return false
  }
  return false
}
