import type { BinaryBytesPerLineMode } from './binaryTypes'

export const DEFAULT_ROW_HEIGHT = 22
export const AUTO_16_MIN_WIDTH = 660

export function resolveBytesPerLine(mode: BinaryBytesPerLineMode, containerWidth: number): 8 | 16 {
  if (mode === 8 || mode === 16) return mode
  if (containerWidth > 0 && containerWidth < AUTO_16_MIN_WIDTH) return 8
  return 16
}

/** 010 Editor 风格 8 位起十六进制偏移地址 */
export function formatBinaryAddress(offset: number, totalSize: number): string {
  const maxOffset = Math.max(0, totalSize - 1)
  const digits = Math.max(8, maxOffset.toString(16).length)
  return offset.toString(16).padStart(digits, '0').toUpperCase()
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function byteToPrintableAscii(byte: number): string {
  return byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '.'
}
