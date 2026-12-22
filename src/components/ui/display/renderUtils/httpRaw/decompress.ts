import { gunzipToText } from '../gzipInflate'

/**
 * 响应体解压缩与二进制检测（自包含纯函数，无 i18n / 第三方依赖）。
 */

/** Gzip 解压缩：输入 gzip 字节返回 UTF-8 文本。 */
export function decompressGzip(compressedData: Uint8Array): string {
  try {
    return gunzipToText(compressedData)
  } catch (error) {
    console.warn('[GHttpRenderView] gzip decompress failed:', error)
    throw error
  }
}

/** 检测字符串前两字节是否为 gzip 魔数（0x1f 0x8b）。 */
export function isGzipCompressed(data: string): boolean {
  if (data.length < 2) return false
  return data.charCodeAt(0) === 0x1f && data.charCodeAt(1) === 0x8b
}

const BINARY_SAMPLE_LENGTH = 200
const BINARY_SUSPICIOUS_RATIO = 0.05

/**
 * 判断文本前段是否像二进制数据：只统计控制字符与 U+FFFD 替换符，
 * 中文等非 ASCII 可打印字符属于合法文本，不能算作二进制。
 */
export function looksLikeBinaryContent(text: string, sampleLength: number = BINARY_SAMPLE_LENGTH): boolean {
  const sample = text.slice(0, sampleLength)
  if (!sample) return false

  let suspicious = 0
  for (let i = 0; i < sample.length; i++) {
    const code = sample.charCodeAt(i)
    if (code === 0x00) return true
    const isControl = code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d
    const isC1 = code >= 0x7f && code <= 0x9f
    if (isControl || isC1 || code === 0xfffd) suspicious++
  }
  return suspicious / sample.length > BINARY_SUSPICIOUS_RATIO
}

function toRawBytes(content: string): Uint8Array {
  const bytes = new Uint8Array(content.length)
  for (let i = 0; i < content.length; i++) bytes[i] = content.charCodeAt(i) & 0xff
  return bytes
}

function byteDump(content: string, count: number, perLine: boolean): string {
  const lines: string[] = []
  const limit = Math.min(count, content.length)
  for (let i = 0; i < limit; i++) {
    const code = content.charCodeAt(i)
    const hex = code.toString(16).padStart(2, '0')
    if (perLine) {
      lines.push(`  [${i}] 0x${hex} (${code})`)
    } else {
      lines.push(`[${String(i).padStart(2, '0')}] 0x${hex}`)
    }
  }
  return perLine ? lines.join('\n') : lines.join(' ')
}

function gzipFailureNotice(error: unknown, content: string, contentType: string, contentEncoding: string): string {
  const msg = error instanceof Error ? error.message : String(error)
  const preview = content.substring(0, 200) + (content.length > 200 ? '...' : '')
  return [
    `/* Gzip decompression failed: ${msg} */`,
    `/* content-type: ${contentType}, content-encoding: ${contentEncoding || 'unspecified'}, length: ${content.length} */`,
    '/* first bytes: */',
    byteDump(content, 16, true),
    `/* preview: ${preview} */`
  ].join('\n')
}

function binaryContentNotice(content: string, contentType: string, contentEncoding: string): string {
  return [
    `/* Binary or mis-encoded content detected (content-type: ${contentType}, ` +
      `content-encoding: ${contentEncoding || 'unspecified'}, length: ${content.length}) */`,
    `/* first bytes: ${byteDump(content, 16, false)} */`,
    '/* not gzip data; view with hexadecimal view or decode manually */'
  ].join('\n')
}

/**
 * 尝试解压缩内容：只认 gzip 魔数，避免对已解压文本二次解压；
 * 文本型内容包含乱码时转为提示块，便于定位。
 */
export function tryDecompressContent(content: string, contentType: string = '', contentEncoding: string = ''): string {
  if (!content) return content

  const lowerType = contentType.toLowerCase()
  const isJavaScript = lowerType.includes('javascript')
  const isAspx = lowerType.includes('aspx') || lowerType.includes('text/html')
  const isTextFile = lowerType.includes('text/') || isJavaScript || isAspx

  if (isGzipCompressed(content)) {
    try {
      return gunzipToText(toRawBytes(content))
    } catch (error) {
      return gzipFailureNotice(error, content, contentType, contentEncoding)
    }
  }

  if (isTextFile && looksLikeBinaryContent(content)) {
    const bytes = toRawBytes(content)
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      try {
        return gunzipToText(bytes)
      } catch (error) {
        console.warn('[GHttpRenderView] forced gzip decompress failed:', error)
      }
    }
    return binaryContentNotice(content, contentType, contentEncoding)
  }

  return content
}
