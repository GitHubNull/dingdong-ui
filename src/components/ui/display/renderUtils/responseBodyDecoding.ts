import { looksLikeBinaryContent, tryDecompressContent } from './httpRaw/decompress'

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function decodeBase64(input: string): string {
  if (typeof atob === 'function') return atob(input)
  const clean = input.replace(/=+$/, '')
  let output = ''
  let buffer = 0
  let bits = 0
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE64_ALPHABET.indexOf(clean[i])
    if (idx < 0) throw new Error('invalid base64 input')
    buffer = (buffer << 6) | idx
    bits += 6
    if (bits >= 8) {
      bits -= 8
      output += String.fromCharCode((buffer >> bits) & 0xff)
    }
  }
  return output
}

/**
 * 响应体解码处理：集成 gzip 解压缩与乱码兜底（Base64 / URL 解码）。
 */
export function processResponseBodyDecoding(body: string, contentType?: string): string {
  if (!body || typeof body !== 'string') return body

  const type = contentType?.toLowerCase() || ''

  try {
    const decodedBody = tryDecompressContent(body, type, '')
    if (decodedBody !== body) return decodedBody
  } catch (error) {
    console.warn('[GHttpRenderView] response body decompress failed:', error)
  }

  if (looksLikeBinaryContent(body, 200)) {
    try {
      if (/^[A-Za-z0-9+/]*={0,2}$/.test(body.trim())) {
        return decodeBase64(body)
      }
      return decodeURIComponent(body)
    } catch (error) {
      console.warn('[GHttpRenderView] alternative body decoding failed:', error)
      if (type.includes('javascript') || type.includes('css')) {
        return (
          '/* Content may be gzip-compressed and cannot be displayed directly */\n' +
          `/* original length: ${body.length} chars */\n` +
          `/* content-type: ${contentType} */\n\n` +
          `${body.substring(0, 200)}...`
        )
      }
    }
  }

  return body
}
