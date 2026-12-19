/**
 * hex dump：string（UTF-8 编码）或 Uint8Array → offset + hex + ascii 行模型。
 */
import type { HexRow } from './httpTypes'

export function toBytes(input: string | Uint8Array): Uint8Array {
  if (input instanceof Uint8Array) return input
  return new TextEncoder().encode(input)
}

export function buildHexDump(input: string | Uint8Array, bytesPerRow = 16): HexRow[] {
  const bytes = toBytes(input)
  const rows: HexRow[] = []
  for (let i = 0; i < bytes.length; i += bytesPerRow) {
    const slice = bytes.slice(i, i + bytesPerRow)
    const hex: string[] = []
    let ascii = ''
    for (let j = 0; j < slice.length; j++) {
      const b = slice[j]
      hex.push(b.toString(16).padStart(2, '0'))
      ascii += b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'
    }
    rows.push({ offset: i.toString(16).padStart(8, '0'), hex, ascii })
  }
  return rows
}
