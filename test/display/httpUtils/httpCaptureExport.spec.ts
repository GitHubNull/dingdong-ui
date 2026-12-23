// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import {
  canvasToBlob,
  canvasToDataUrl,
  copyCanvasPng,
  dataUrlToBlob
} from '@/components/ui/display/httpUtils/httpCanvasExport'
import {
  buildHttpCaptureOptions,
  decodePayloadText,
  resolveScopeKinds
} from '@/components/ui/display/httpUtils/httpCaptureSnapshot'
import type { HighlightLine } from '@/components/ui/display/httpUtils/httpTypes'

describe('httpCanvasExport', () => {
  it('converts base64 and plain data urls to Blob and handles invalid input', async () => {
    const b1 = dataUrlToBlob('data:image/png;base64,AQID')!
    expect(b1.type).toBe('image/png')
    expect(Array.from(new Uint8Array(await b1.arrayBuffer()))).toEqual([1, 2, 3])
    const b2 = dataUrlToBlob('data:text/plain,a%20b')!
    expect(await b2.text()).toBe('a b')
    expect(dataUrlToBlob('not-a-data-url')).toBeNull()
  })

  it('uses canvas.toBlob when available and falls back to dataUrl', async () => {
    const pngBlob = new Blob(['x'], { type: 'image/png' })
    const c1 = { toBlob: (cb: (b: Blob | null) => void) => cb(pngBlob) } as unknown as HTMLCanvasElement
    expect(await canvasToBlob(c1)).toBe(pngBlob)
    const c2 = {
      toBlob: undefined,
      toDataURL: () => 'data:image/png;base64,AQID'
    } as unknown as HTMLCanvasElement
    expect(await canvasToBlob(c2)).toBeInstanceOf(Blob)
  })

  it('copyCanvasPng prefers injected copyBlob and falls back to clipboard.write', async () => {
    const copyBlob = vi.fn().mockResolvedValue(true)
    const canvas = {
      toBlob: (cb: (b: Blob | null) => void) => cb(new Blob(['p'], { type: 'image/png' })),
      toDataURL: () => ''
    } as unknown as HTMLCanvasElement
    expect(await copyCanvasPng(canvas, copyBlob)).toBe(true)
    expect(copyBlob).toHaveBeenCalledTimes(1)

    const write = vi.fn().mockResolvedValue(undefined)
    const origDesc = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write } })
    vi.stubGlobal('ClipboardItem', class ClipboardItem {
      constructor(public items: Record<string, Blob>) {}
    })
    try {
      expect(await copyCanvasPng(canvas)).toBe(true)
      expect(write).toHaveBeenCalledTimes(1)
    } finally {
      if (origDesc) Object.defineProperty(navigator, 'clipboard', origDesc)
      vi.unstubAllGlobals()
    }
  })

  it('canvasToDataUrl returns empty string on throwing canvas', () => {
    const canvas = {
      toDataURL: () => { throw new Error('not implemented') }
    } as unknown as HTMLCanvasElement
    expect(canvasToDataUrl(canvas)).toBe('')
  })
})

describe('httpCaptureSnapshot', () => {
  it('decodes string and binary payloads safely', () => {
    expect(decodePayloadText(null)).toBe('')
    expect(decodePayloadText({ content: 'abc' })).toBe('abc')
    expect(decodePayloadText({ content: new TextEncoder().encode('GET') })).toBe('GET')
  })

  it('resolves scope kinds and layouts for panels modes', () => {
    expect(resolveScopeKinds('current', 'response', 'both', ['request', 'response']))
      .toEqual({ kinds: ['response'], layout: 'single' })
    expect(resolveScopeKinds('request', 'response', 'both', ['request', 'response']))
      .toEqual({ kinds: ['request'], layout: 'single' })
    expect(resolveScopeKinds('horizontal', 'request', 'both', ['response', 'request']))
      .toEqual({ kinds: ['response', 'request'], layout: 'horizontal' })
    expect(resolveScopeKinds('vertical', 'request', 'request', ['request', 'response']))
      .toEqual({ kinds: ['request'], layout: 'vertical' })
  })

  it('uses panel slices when present and falls back to full tokenized content otherwise', () => {
    const customLines: HighlightLine[] = [{ lineNumber: 3, text: 'abc', tokens: [] }]
    const opts = buildHttpCaptureOptions({
      scope: 'horizontal',
      mode: 'visible',
      activeKind: 'request',
      panels: 'both',
      order: ['request', 'response'],
      labels: { request: 'Req', response: 'Res' },
      getHandle: kind => kind === 'request'
        ? {
            getCaptureSlice: full => {
              expect(full).toBe(false)
              return { lines: customLines, lineStarts: [10] }
            },
            getCaptureMeta: () => ({ fontSize: 14, lineHeight: 22, fontFamily: 'mono', showLineNumbers: true })
          }
        : undefined,
      contentOf: () => 'X-Header: 1\r\n\r\nbody',
      highlightsOf: () => [{ start: 10, end: 13, color: 'red' }],
      bookmarksOf: kind => (kind === 'request' ? [{ line: 3, note: 'n' }] : [])
    })
    expect(opts.layout).toBe('horizontal')
    expect(opts.panes).toHaveLength(2)
    expect(opts.panes[0]).toMatchObject({ title: 'Req', fontSize: 14, lineHeight: 22 })
    expect(opts.panes[0].lines[0].lineNumber).toBe(3)
    expect(opts.panes[1].title).toBe('Res')
    expect(opts.panes[1].lines.length).toBeGreaterThanOrEqual(3)
    expect(opts.panes[1].lineStarts[1]).toBeGreaterThan(0)
  })

  it('drops blank panes and collapses layout to single when only one non-blank pane remains', () => {
    const opts = buildHttpCaptureOptions({
      scope: 'vertical',
      mode: 'full',
      activeKind: 'request',
      panels: 'both',
      order: ['request', 'response'],
      labels: { request: 'Req', response: 'Res' },
      getHandle: () => undefined,
      contentOf: kind => (kind === 'request' ? 'GET / HTTP/1.1' : ''),
      highlightsOf: () => [],
      bookmarksOf: () => []
    })
    expect(opts.panes).toHaveLength(1)
    expect(opts.panes[0].title).toBe('')
    expect(opts.layout).toBe('single')
  })
})
