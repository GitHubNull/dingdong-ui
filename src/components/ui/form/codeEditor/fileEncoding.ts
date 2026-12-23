import type { CodeEditorFileEncoding, CodeEditorOpenEncoding } from '../../types/form'

export const SAVE_ENCODING_OPTIONS: ReadonlyArray<{ value: CodeEditorFileEncoding; label: string }> = [
  { value: 'utf-8', label: 'UTF-8' },
  { value: 'utf-8-bom', label: 'UTF-8 BOM' },
  { value: 'utf-16le', label: 'UTF-16 LE' },
  { value: 'utf-16be', label: 'UTF-16 BE' },
  { value: 'latin1', label: 'ISO-8859-1' }
]

export const OPEN_ENCODING_OPTIONS: ReadonlyArray<{ value: CodeEditorOpenEncoding; label: string }> = [
  { value: 'utf-8', label: 'UTF-8' },
  { value: 'utf-16le', label: 'UTF-16 LE' },
  { value: 'gbk', label: 'GBK' },
  { value: 'latin1', label: 'ISO-8859-1' }
]

export function encodeFileContent(text: string, encoding: CodeEditorFileEncoding = 'utf-8'): Uint8Array {
  if (encoding === 'utf-8' || encoding === 'utf-8-bom') {
    const body = new TextEncoder().encode(text)
    if (encoding === 'utf-8') return body
    const out = new Uint8Array(body.length + 3)
    out.set([0xef, 0xbb, 0xbf], 0)
    out.set(body, 3)
    return out
  }
  if (encoding === 'utf-16le' || encoding === 'utf-16be') {
    const littleEndian = encoding === 'utf-16le'
    const out = new Uint8Array(2 + text.length * 2)
    out[0] = littleEndian ? 0xff : 0xfe
    out[1] = littleEndian ? 0xfe : 0xff
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i)
      const offset = 2 + i * 2
      out[offset] = littleEndian ? code & 0xff : code >> 8
      out[offset + 1] = littleEndian ? code >> 8 : code & 0xff
    }
    return out
  }
  const out = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) & 0xff
  return out
}

export async function decodeFileContent(file: Blob, encoding: CodeEditorOpenEncoding = 'utf-8'): Promise<string> {
  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  let label = encoding
  if (label === 'utf-8-bom') label = 'utf-8'
  if (bytes.length >= 2) {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) label = 'utf-16le'
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) {
      const swapped = new Uint8Array(bytes.length)
      for (let i = 0; i < bytes.length - 1; i += 2) {
        swapped[i] = bytes[i + 1]
        swapped[i + 1] = bytes[i]
      }
      const decoded = new TextDecoder('utf-16le').decode(swapped)
      return decoded.charCodeAt(0) === 0xfeff ? decoded.slice(1) : decoded
    }
  }
  try {
    return new TextDecoder(label).decode(bytes)
  } catch {
    throw new Error(`unsupported encoding: ${encoding}`)
  }
}
