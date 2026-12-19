/**
 * 编解码函数族：base64 / url / htmlEntity / unicode / hex 双向，UTF-8 安全。
 * 统一返回 { ok, result, error }，不抛异常。
 */
import type { CodecDirection, CodecKind, CodecResult } from './httpTypes'
import { toBytes } from './httpHexDump'

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function encodeBase64(input: string): CodecResult {
  const bytes = toBytes(input)
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : undefined
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : undefined
    out += B64_ALPHABET[b0 >> 2]
    out += B64_ALPHABET[((b0 & 0x03) << 4) | (b1 === undefined ? 0 : b1 >> 4)]
    out += b1 === undefined ? '=' : B64_ALPHABET[((b1 & 0x0f) << 2) | (b2 === undefined ? 0 : b2 >> 6)]
    out += b2 === undefined ? '=' : B64_ALPHABET[b2 & 0x3f]
  }
  return { ok: true, result: out }
}

function decodeBase64(input: string): CodecResult {
  const clean = input.replace(/\s+/g, '')
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 !== 0) {
    return { ok: false, result: '', error: '非法 Base64 输入' }
  }
  const bytes: number[] = []
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = B64_ALPHABET.indexOf(clean[i])
    const c1 = B64_ALPHABET.indexOf(clean[i + 1])
    const c2 = clean[i + 2] === '=' ? -1 : B64_ALPHABET.indexOf(clean[i + 2])
    const c3 = clean[i + 3] === '=' ? -1 : B64_ALPHABET.indexOf(clean[i + 3])
    bytes.push((c0 << 2) | (c1 >> 4))
    if (c2 !== -1) bytes.push(((c1 & 0x0f) << 4) | (c2 >> 2))
    if (c3 !== -1) bytes.push(((c2 & 0x03) << 6) | c3)
  }
  try {
    return { ok: true, result: new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)) }
  } catch {
    return { ok: false, result: '', error: 'Base64 解码结果不是合法 UTF-8' }
  }
}

function encodeUrl(input: string): CodecResult {
  return { ok: true, result: encodeURIComponent(input) }
}

function decodeUrl(input: string): CodecResult {
  try {
    return { ok: true, result: decodeURIComponent(input) }
  } catch {
    return { ok: false, result: '', error: '非法 URL 编码序列' }
  }
}

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

const HTML_ENTITY_REVERSE: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
  nbsp: ' '
}

function encodeHtmlEntity(input: string): CodecResult {
  return { ok: true, result: input.replace(/[&<>"']/g, c => HTML_ENTITIES[c]) }
}

function decodeHtmlEntity(input: string): CodecResult {
  const result = input.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (whole, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const code = parseInt(entity.slice(2), 16)
      return Number.isNaN(code) ? whole : String.fromCodePoint(code)
    }
    if (entity.startsWith('#')) {
      const code = parseInt(entity.slice(1), 10)
      return Number.isNaN(code) ? whole : String.fromCodePoint(code)
    }
    return HTML_ENTITY_REVERSE[entity] ?? whole
  })
  return { ok: true, result }
}

function encodeUnicode(input: string): CodecResult {
  let out = ''
  for (const ch of input) {
    const code = ch.codePointAt(0) ?? 0
    out += code > 0xffff
      ? `\\u${(ch.charCodeAt(0)).toString(16).padStart(4, '0')}\\u${(ch.charCodeAt(1)).toString(16).padStart(4, '0')}`
      : `\\u${code.toString(16).padStart(4, '0')}`
  }
  return { ok: true, result: out }
}

function decodeUnicode(input: string): CodecResult {
  const result = input.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
    String.fromCharCode(parseInt(hex, 16))
  )
  return { ok: true, result }
}

function encodeHex(input: string): CodecResult {
  const bytes = toBytes(input)
  return { ok: true, result: Array.from(bytes, b => b.toString(16).padStart(2, '0')).join(' ') }
}

function decodeHex(input: string): CodecResult {
  const clean = input.replace(/[\s,]+/g, '')
  if (clean.length === 0 || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    return { ok: false, result: '', error: '非法 Hex 输入（需偶数位十六进制字符）' }
  }
  const bytes = new Uint8Array(clean.length / 2)
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16)
  }
  try {
    return { ok: true, result: new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  } catch {
    return { ok: false, result: '', error: 'Hex 解码结果不是合法 UTF-8' }
  }
}

const CODEC_TABLE: Record<CodecKind, Record<CodecDirection, (input: string) => CodecResult>> = {
  base64: { encode: encodeBase64, decode: decodeBase64 },
  url: { encode: encodeUrl, decode: decodeUrl },
  htmlEntity: { encode: encodeHtmlEntity, decode: decodeHtmlEntity },
  unicode: { encode: encodeUnicode, decode: decodeUnicode },
  hex: { encode: encodeHex, decode: decodeHex }
}

export function applyCodec(kind: CodecKind, direction: CodecDirection, input: string): CodecResult {
  return CODEC_TABLE[kind][direction](input)
}
