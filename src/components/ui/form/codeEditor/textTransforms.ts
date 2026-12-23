import type { CodeEditorHexFormat } from '../../types/form'

export function encodeHexText(text: string, format: CodeEditorHexFormat = {}): string {
  const prefix = format.prefix ?? ''
  const separator = format.separator ?? ' '
  const uppercase = format.uppercase ?? false
  const bytes = new TextEncoder().encode(text)
  const parts: string[] = []
  for (const byte of bytes) {
    let hex = byte.toString(16).padStart(2, '0')
    if (uppercase) hex = hex.toUpperCase()
    parts.push(`${prefix}${hex}`)
  }
  return parts.join(separator)
}

/** 解码 0xff / ff 混合、空格/逗号/分号/换行分隔或连续 hex 串；遇到非 hex 字符或奇数半字节抛错 */
export function decodeHexText(input: string): string {
  const withoutPrefix = input.replace(/0[xX]/g, '')
  if (withoutPrefix.trim() === '') return ''
  if (!/^[\s,;:\-_0-9a-fA-F]+$/.test(withoutPrefix)) throw new Error('invalid hex input')
  const compact = withoutPrefix.replace(/[\s,;:\-_]+/g, '')
  if (compact.length % 2 !== 0) throw new Error('odd hex length')
  const bytes = new Uint8Array(compact.length / 2)
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(compact.slice(i * 2, i * 2 + 2), 16)
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
}

export function toTitleCaseText(input: string): string {
  return input.toLowerCase().replace(/(^|[^\p{L}\p{N}])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase())
}

export function swapCaseText(input: string): string {
  return input.replace(/[a-zA-Z]/g, ch => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
}
