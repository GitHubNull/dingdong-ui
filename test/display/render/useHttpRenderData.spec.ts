// @vitest-environment happy-dom

import { describe, expect, it, vi } from 'vitest'
import { useHttpRenderData } from '@/components/ui/display/renderUtils/useHttpRenderData'

// 兼容旧版 Vitest 在 Node 24 + happy-dom 下对 Vue CJS 命名导出的加载。
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const CHINESE_HTML =
  '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>正在重定向</title></head>' +
  '<body><a href="/search?q=%E4%B8%AD%E6%96%87">搜索</a><p>正文 ► 列表</p></body></html>'

const GZIP_CHINESE_HTML_B64 =
  'H4sIAAAAAAACA3u2dvHTOStetvc+XTfr6YSJCjYZJbk5djZJ+SmVdk92rH02rd1GH8yx0QfLcD2juQYArMl+CZMAAAA='

function gzipBinaryString(base64: string): string {
  const binary = atob(base64)
  let out = ''
  for (let i = 0; i < binary.length; i++) out += binary[i]
  return out
}

describe('useHttpRenderData', () => {
  it('keeps chinese html response body for render tab', () => {
    const data = useHttpRenderData({
      content: '',
      rawBody: CHINESE_HTML,
      contentType: 'text/html; charset=utf-8'
    })

    expect(data.isHtmlContent.value).toBe(true)
    expect(data.hasPreview.value).toBe(true)
    expect(data.responseBody.value).toBe(CHINESE_HTML)
    expect(data.sanitizedContent.value).not.toContain('JavaScript/ASPX文件显示异常')
    expect(data.sanitizedContent.value).not.toContain('request.raw.jsAbnormalBlock')
    expect(data.sanitizedContent.value).toContain('%E4%B8%AD%E6%96%87')
    expect(data.sanitizedContent.value).toContain('正在重定向')
    expect(data.removedScriptCount.value).toBe(0)
  })

  it('counts stripped script blocks without dropping the body', () => {
    const html =
      '<!doctype html><html lang="zh-CN"><head><title>正在重定向</title>' +
      '<script type="text/javascript">window.$Config = {}</script>' +
      '<script src="https://example.com/app.js" integrity="x"></script>' +
      '</head><body style="display: none"></body></html>'
    const data = useHttpRenderData({
      content: '',
      rawBody: html,
      contentType: 'text/html; charset=utf-8'
    })

    expect(data.removedScriptCount.value).toBe(2)
    expect(data.sanitizedContent.value).not.toContain('<script')
    expect(data.responseBody.value).toBe(html)
  })

  it('does not count script tags in plain text content', () => {
    const text = '示例：<script>alert(1)</script>'
    const data = useHttpRenderData({
      content: '',
      rawBody: text,
      contentType: 'text/plain'
    })

    expect(data.removedScriptCount.value).toBe(0)
    expect(data.hasPreview.value).toBe(false)
    expect(data.sanitizedContent.value).toContain('&lt;script&gt;')
  })

  it('request payloads are never previewable', () => {
    const data = useHttpRenderData({
      content: 'GET /api HTTP/1.1\r\nHost: example.com\r\n\r\n',
      isRequest: true
    })
    expect(data.isRenderableContent.value).toBe(false)
    expect(data.hasPreview.value).toBe(false)
  })

  it('decompresses gzip binary string bodies by magic bytes', () => {
    const compressed = gzipBinaryString(GZIP_CHINESE_HTML_B64)
    const data = useHttpRenderData({
      content: '',
      rawBody: compressed,
      contentType: 'text/html; charset=utf-8'
    })
    expect(data.isHtmlContent.value).toBe(true)
    expect(data.responseBody.value).toContain('正在重定向')
    expect(data.sanitizedContent.value).not.toContain('Gzip decompression failed')
  })

  it('builds media data url for image payloads', () => {
    const data = useHttpRenderData({
      content: '',
      rawBody: 'iVBORw0KGgo=',
      contentType: 'image/png'
    })
    expect(data.isImageContent.value).toBe(true)
    expect(data.hasPreview.value).toBe(true)
    expect(data.mediaDataUrl.value).toBe('data:image/png;base64,iVBORw0KGgo=')
  })

  it('highlights json source with dd-tok spans and reports line/char counts', () => {
    const json = '{\n  "name": "alice",\n  "age": 30\n}'
    const data = useHttpRenderData({
      content: '',
      rawBody: json,
      contentType: 'application/json'
    })
    expect(data.hasPreview.value).toBe(false)
    expect(data.lineCount.value).toBe(4)
    expect(data.charCount.value).toBe(json.length)
    expect(data.highlightedSource.value).toContain('<span class="dd-tok-property">')
    expect(data.highlightedSource.value).toContain('<span class="dd-tok-string">')
    expect(data.highlightedSource.value).toContain('<span class="dd-tok-number">')
  })

  it('parses render info from a full HTTP response when contentType is absent', () => {
    const data = useHttpRenderData({
      content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1}'
    })
    expect(data.renderInfo.value?.contentType).toBe('application/json')
    expect(data.responseBody.value).toBe('{"a":1}')
    expect(data.lineCount.value).toBe(1)
  })
})
