import { parseHexByteQuery } from '../hexUtils/hexSearch'
import type { BinarySearchMatch, BinarySearchQuery } from './binaryTypes'

export { parseHexByteQuery }

/** 解析十六进制字节输入（支持空格/冒号/逗号/0x 前缀） */
export function parseHexInput(input: string): Uint8Array | null {
  return parseHexByteQuery(input)
}

/** 格式化字节数组为大写十六进制字符串 */
export function formatBytesAsHex(bytes: Uint8Array, separator = ' '): string {
  const parts = new Array<string>(bytes.length)
  for (let i = 0; i < bytes.length; i++) {
    parts[i] = bytes[i].toString(16).padStart(2, '0').toUpperCase()
  }
  return parts.join(separator)
}

/** 解析偏移输入：支持 0x1A0 / $1A0 / 1A0h（十六进制）与纯十进制 */
export function parseOffsetInput(input: string, totalSize: number): number | null {
  const trimmed = input.trim()
  if (!trimmed || totalSize <= 0) return null
  let value = Number.NaN
  if (/^0x[0-9a-f]+$/i.test(trimmed)) {
    value = Number.parseInt(trimmed.slice(2), 16)
  } else if (/^\$[0-9a-f]+$/i.test(trimmed)) {
    value = Number.parseInt(trimmed.slice(1), 16)
  } else if (/^[0-9a-f]+h$/i.test(trimmed)) {
    value = Number.parseInt(trimmed.slice(0, -1), 16)
  } else if (/^\d+$/.test(trimmed)) {
    value = Number.parseInt(trimmed, 10)
  } else if (/^[0-9a-f]+$/i.test(trimmed)) {
    value = Number.parseInt(trimmed, 16)
  }
  if (!Number.isFinite(value) || value < 0 || value >= totalSize) return null
  return value
}

function toAsciiLower(byte: number): number {
  return byte >= 0x41 && byte <= 0x5a ? byte + 0x20 : byte
}

/** 在连续字节流中搜索（跨行连续匹配） */
export function searchBinaryBytes(
  bytes: Uint8Array,
  query: BinarySearchQuery,
  maxMatches = 10000
): BinarySearchMatch[] {
  const patternText = query.pattern
  if (!patternText || bytes.length === 0) return []

  let pattern: Uint8Array
  let ignoreAsciiCase = false

  if (query.mode === 'hex') {
    const parsed = parseHexByteQuery(patternText)
    if (!parsed || parsed.length === 0) return []
    pattern = parsed
  } else {
    pattern = new TextEncoder().encode(patternText)
    if (pattern.length === 0) return []
    ignoreAsciiCase = !query.caseSensitive
  }

  const pLen = pattern.length
  if (pLen > bytes.length) return []

  const lowerPattern = ignoreAsciiCase
    ? Uint8Array.from(pattern, (b) => toAsciiLower(b))
    : pattern

  const matches: BinarySearchMatch[] = []
  const maxStart = bytes.length - pLen

  for (let i = 0; i <= maxStart; i++) {
    let matched = true
    for (let j = 0; j < pLen; j++) {
      const candidate = ignoreAsciiCase ? toAsciiLower(bytes[i + j]) : bytes[i + j]
      if (candidate !== lowerPattern[j]) {
        matched = false
        break
      }
    }
    if (!matched) continue
    matches.push({ offset: i, length: pLen })
    if (matches.length >= maxMatches) break
  }

  return matches
}

/** 将替换输入按当前模式解析为字节序列 */
export function parseReplaceBytes(mode: 'hex' | 'text', text: string): Uint8Array | null {
  if (!text) return null
  if (mode === 'hex') {
    return parseHexByteQuery(text)
  }
  const encoded = new TextEncoder().encode(text)
  return encoded.length > 0 ? encoded : null
}
