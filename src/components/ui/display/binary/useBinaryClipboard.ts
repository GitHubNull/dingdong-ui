import { formatBytesAsHex, parseHexInput } from './binarySearch'
import type { BinaryByteRange } from './binaryTypes'

interface ClipboardActionsOptions {
  readRange: (range: BinaryByteRange) => Uint8Array
  getActiveRange: () => BinaryByteRange | null
  getCursor: () => number
  isReadonly: () => boolean
  applyOverwrite: (offset: number, bytes: Uint8Array) => boolean
  onCopied?: (kind: 'hex' | 'bytes') => void
}

async function writeTextFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // 回退到 execCommand
    }
  }
  if (typeof document === 'undefined') return false
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;'
  document.body.appendChild(textarea)
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  textarea.remove()
  return ok
}

export function useBinaryClipboard(options: ClipboardActionsOptions) {
  async function copyHex(): Promise<boolean> {
    const range = options.getActiveRange()
    if (!range) return false
    const slice = options.readRange(range)
    if (!slice.length) return false
    const ok = await writeTextFallback(formatBytesAsHex(slice))
    if (ok) options.onCopied?.('hex')
    return ok
  }

  async function copyBytes(): Promise<boolean> {
    const range = options.getActiveRange()
    if (!range) return false
    const slice = options.readRange(range)
    if (!slice.length) return false
    const hexFallback = formatBytesAsHex(slice)

    if (
      typeof navigator !== 'undefined'
      && navigator.clipboard?.write
      && typeof ClipboardItem !== 'undefined'
    ) {
      try {
        const binaryBlob = new Blob([slice.slice()], { type: 'application/octet-stream' })
        const textBlob = new Blob([hexFallback], { type: 'text/plain' })
        const item = new ClipboardItem({
          'web application/octet-stream': binaryBlob,
          'text/plain': textBlob
        })
        await navigator.clipboard.write([item])
        options.onCopied?.('bytes')
        return true
      } catch {
        // 浏览器限制非标准 MIME 时降级为纯文本 hex 写入
      }
    }

    const ok = await writeTextFallback(hexFallback)
    if (ok) options.onCopied?.('bytes')
    return ok
  }

  async function pasteOverwrite(providedText?: string): Promise<boolean> {
    if (options.isReadonly()) return false
    let rawText = providedText
    if (rawText === undefined) {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
        try {
          rawText = await navigator.clipboard.readText()
        } catch {
          return false
        }
      }
    }
    if (!rawText) return false
    const parsedHex = parseHexInput(rawText)
    const payload = parsedHex ?? new TextEncoder().encode(rawText)
    if (!payload.length) return false
    const range = options.getActiveRange()
    const targetOffset = range ? range.start : options.getCursor()
    return options.applyOverwrite(targetOffset, payload)
  }

  function fillSelection(byteValue: number): boolean {
    if (options.isReadonly()) return false
    const range = options.getActiveRange()
    if (!range) return false
    const clamped = byteValue & 0xff
    const length = range.end - range.start + 1
    if (length <= 0) return false
    const filled = new Uint8Array(length)
    filled.fill(clamped)
    return options.applyOverwrite(range.start, filled)
  }

  return {
    copyHex,
    copyBytes,
    pasteOverwrite,
    fillSelection
  }
}
