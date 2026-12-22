import { describe, expect, it } from 'vitest'
import {
  isGzipCompressed,
  looksLikeBinaryContent,
  tryDecompressContent
} from '@/components/ui/display/renderUtils/httpRaw/decompress'
import { isRenderableMediaType } from '@/components/ui/display/renderUtils/httpRaw/media'

const GZIP_TEXT_B64 = 'H4sIAAAAAAACA0vOzysuUchNLS5OTE9VsFVQykjNyclXSK/KLFACACOpKHocAAAA'
const GZIP_ZH_HTML_B64 = 'H4sIAAAAAAACA3u2dvHTOStetvc+XTfr6YSJCjYZJbk5djZJ+SmVdk92rH02rd1GH8yx0QfLcD2juQYArMl+CZMAAAA='

function binaryFromBase64(base64: string): string {
  const binary = atob(base64)
  let out = ''
  for (let i = 0; i < binary.length; i++) out += binary[i]
  return out
}

const CHINESE_HTML =
  '\r\n\r\n<!-- Copyright (C) Microsoft Corporation. All rights reserved. -->\r\n<!DOCTYPE html>\r\n' +
  '<html>\r\n<head>\r\n    <title>正在重定向</title>\r\n' +
  '    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\r\n</head>\r\n' +
  '<body><a href="/search?q=%E4%B8%AD%E6%96%87">搜索</a><p>正文 ► 列表 ♦ 符号</p></body></html>'

describe('looksLikeBinaryContent', () => {
  it('treats valid unicode text as text', () => {
    expect(looksLikeBinaryContent('<!doctype html><title>正在重定向</title>')).toBe(false)
    expect(looksLikeBinaryContent('emoji 😀 与符号 ► ♦')).toBe(false)
    expect(looksLikeBinaryContent('')).toBe(false)
  })

  it('flags control-char and replacement-char heavy samples', () => {
    expect(looksLikeBinaryContent('\x00abc')).toBe(true)
    expect(looksLikeBinaryContent('\x01\x02\x03\x04\x05\x06\x07\x0b\x0c\x0e\x0f<table>')).toBe(true)
    expect(looksLikeBinaryContent('\ufffd'.repeat(20) + 'text')).toBe(true)
  })

  it('tolerates a single suspicious char mixed into text', () => {
    const text = '<!doctype html><title>正常页面</title>' + '\ufffd' + '正文'.repeat(50)
    expect(looksLikeBinaryContent(text)).toBe(false)
  })
})

describe('isGzipCompressed', () => {
  it('detects gzip magic bytes only', () => {
    expect(isGzipCompressed(binaryFromBase64(GZIP_TEXT_B64))).toBe(true)
    expect(isGzipCompressed('plain')).toBe(false)
    expect(isGzipCompressed('\x1f')).toBe(false)
  })
})

describe('tryDecompressContent', () => {
  it('keeps utf-8 html containing CJK unchanged', () => {
    expect(tryDecompressContent(CHINESE_HTML, 'text/html; charset=utf-8', '')).toBe(CHINESE_HTML)
  })

  it('keeps plain text with symbols and percent-encoded urls unchanged', () => {
    const content = '搜索 ► 列表 ♦ 符号 /search?q=%E4%B8%AD'
    expect(tryDecompressContent(content, 'text/html; charset=utf-8', '')).toBe(content)
  })

  it('inflates gzip bytes carried as a binary string', () => {
    const compressed = binaryFromBase64(GZIP_TEXT_B64)
    expect(tryDecompressContent(compressed, 'application/javascript', 'gzip')).toBe(
      'const message = "hello gzip"'
    )
  })

  it('inflates gzip utf-8 html with chinese content', () => {
    const compressed = binaryFromBase64(GZIP_ZH_HTML_B64)
    const result = tryDecompressContent(compressed, 'text/html; charset=utf-8', 'gzip')
    expect(result).toContain('正在重定向')
    expect(result).toContain('中文')
  })

  it('returns a readable notice for broken gzip data', () => {
    const broken = '\x1f\x8b\x08\x00' + 'garbage-gzip-stream'
    const result = tryDecompressContent(broken, 'text/html; charset=utf-8', 'gzip')
    expect(result).toContain('Gzip decompression failed')
    expect(result).toContain('content-type: text/html; charset=utf-8')
  })

  it('still reports genuinely binary text content', () => {
    const binary = '\x00\x01\x02\x03\x05\x06\x07\x08\x0b\x0c\x0e\x0f<html>乱码</html>'
    const result = tryDecompressContent(binary, 'text/html; charset=utf-8', '')
    expect(result).toContain('Binary or mis-encoded content detected')
    expect(result).toContain('content-type: text/html; charset=utf-8')
    expect(result).toContain('0x00')
  })
})

describe('isRenderableMediaType', () => {
  it('classifies image/video/audio/pdf and rejects others', () => {
    expect(isRenderableMediaType('image/png')).toEqual({ isRenderable: true, mediaType: 'image' })
    expect(isRenderableMediaType('video/mp4')).toEqual({ isRenderable: true, mediaType: 'video' })
    expect(isRenderableMediaType('audio/mpeg; charset=binary')).toEqual({ isRenderable: true, mediaType: 'audio' })
    expect(isRenderableMediaType('application/pdf')).toEqual({ isRenderable: true, mediaType: 'pdf' })
    expect(isRenderableMediaType('application/json')).toEqual({ isRenderable: false, mediaType: 'text' })
    expect(isRenderableMediaType('')).toEqual({ isRenderable: false, mediaType: 'unknown' })
  })
})
