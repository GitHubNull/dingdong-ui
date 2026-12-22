// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpRenderView from '@/components/ui/display/GHttpRenderView.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const SCRIPT_ONLY_HTML =
  '<!doctype html><html lang="zh-CN"><head><title>正在重定向</title>' +
  '<script>window.$Config = {}</script>' +
  '<script src="https://example.com/app.js"></script>' +
  '</head><body style="display: none"></body></html>'

const PLAIN_HTML = '<!doctype html><html><head><title>正常页面</title></head><body>正文</body></html>'
const JSON_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1}'
const TEXT_REQ = 'GET /api HTTP/1.1\r\nHost: a.com\r\n\r\n'
const GZIP_ZH_HTML_B64 = 'H4sIAAAAAAACA3u2dvHTOStetvc+XTfr6YSJCjYZJbk5djZJ+SmVdk92rH02rd1GH8yx0QfLcD2juQYArMl+CZMAAAA='

function gzipBinaryString(base64: string): string {
  const binary = atob(base64)
  let out = ''
  for (let i = 0; i < binary.length; i++) out += binary[i]
  return out
}

function mountRender(props: Record<string, unknown> = {}) {
  return mount(GHttpRenderView, {
    global,
    props: { content: '', ...props }
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('GHttpRenderView HTML 安全预览', () => {
  it('shows notice with removed script count in preview mode', () => {
    const w = mountRender({
      content: '',
      rawBody: SCRIPT_ONLY_HTML,
      contentType: 'text/html; charset=utf-8'
    })

    const notice = w.get('[data-testid="render-script-notice"]')
    expect(notice.text()).toContain('已移除 2 个脚本')
    const iframe = w.get('[data-testid="g-http-render-frame"]')
    expect(w.find('[data-testid="g-http-render-frame"]').exists()).toBe(true)
    expect(iframe.attributes('sandbox')).toBe('allow-same-origin allow-scripts allow-forms')
    expect(iframe.attributes('srcdoc')).not.toContain('<script')
  })

  it('hides notice when no scripts were stripped', () => {
    const w = mountRender({
      rawBody: PLAIN_HTML,
      contentType: 'text/html; charset=utf-8'
    })
    expect(w.find('[data-testid="render-script-notice"]').exists()).toBe(false)
    expect(w.find('[data-testid="g-http-render-frame"]').exists()).toBe(true)
  })

  it('decompresses gzip html before rendering', () => {
    const w = mountRender({
      rawBody: gzipBinaryString(GZIP_ZH_HTML_B64),
      contentType: 'text/html; charset=utf-8'
    })
    const frame = w.get('[data-testid="g-http-render-frame"]')
    expect(frame.attributes('srcdoc')).toContain('正在重定向')
  })
})

describe('GHttpRenderView 视图切换', () => {
  it('non-HTML responses default to source view and show prompt in preview', async () => {
    const w = mountRender({ content: JSON_RESP })
    expect(w.find('iframe').exists()).toBe(false)
    expect(w.find('[data-testid="render-source"]').exists()).toBe(true)
    expect(w.get('[data-testid="render-source-pre"]').html()).toContain('dd-tok-property')

    await w.get('[data-testid="render-mode-preview"]').trigger('click')
    const empty = w.get('[data-testid="render-not-renderable"]')
    expect(empty.text()).toContain('无法渲染此内容')
    expect(empty.text()).toContain('不包含可渲染的 HTML 内容')

    await w.get('[data-testid="render-view-source"]').trigger('click')
    expect(w.find('[data-testid="render-source"]').exists()).toBe(true)
  })

  it('requests default to source view and preview shows request prompt', async () => {
    const w = mountRender({ content: TEXT_REQ, isRequest: true })
    expect(w.find('[data-testid="render-source"]').exists()).toBe(true)
    await w.get('[data-testid="render-mode-preview"]').trigger('click')
    expect(w.get('[data-testid="render-not-renderable"]').text()).toContain('请求内容')
  })

  it('toggles line numbers and word wrap in source view', async () => {
    const w = mountRender({ content: JSON_RESP })
    expect(w.find('[data-testid="render-line-numbers"]').exists()).toBe(true)
    await w.get('[data-testid="render-toggle-lines"]').trigger('click')
    expect(w.find('[data-testid="render-line-numbers"]').exists()).toBe(false)

    const pre = w.get('[data-testid="render-source-pre"]')
    expect(pre.classes()).not.toContain('g-http-render-view__pre--wrap')
    await w.get('[data-testid="render-toggle-wrap"]').trigger('click')
    expect(w.get('[data-testid="render-source-pre"]').classes()).toContain('g-http-render-view__pre--wrap')
  })

  it('shows char/line stats from decoded body', () => {
    const w = mountRender({ rawBody: '{"a":1}\n{"b":2}', contentType: 'application/json' })
    expect(w.text()).toContain('行数：2')
    expect(w.text()).toContain('字符数：15')
  })
})

describe('GHttpRenderView 媒体渲染', () => {
  it('renders image data url with zoom controls', async () => {
    const w = mountRender({ rawBody: 'iVBORw0KGgo=', contentType: 'image/png' })
    const img = w.get('.g-http-render-view__image')
    expect(img.attributes('src')).toBe('data:image/png;base64,iVBORw0KGgo=')
    expect(w.get('[data-testid="render-zoom-level"]').text()).toBe('100%')
    await w.get('[data-testid="render-zoom-in"]').trigger('click')
    expect(w.get('[data-testid="render-zoom-level"]').text()).toBe('120%')
    await w.get('[data-testid="render-zoom-out"]').trigger('click')
    expect(w.get('[data-testid="render-zoom-level"]').text()).toBe('100%')
    await w.get('[data-testid="render-zoom-in"]').trigger('click')
    await w.get('[data-testid="render-zoom-reset"]').trigger('click')
    expect(w.get('[data-testid="render-zoom-level"]').text()).toBe('100%')
  })

  it('renders video and audio elements with data urls', () => {
    const video = mountRender({ rawBody: 'AAAA', contentType: 'video/mp4' })
    expect(video.find('video').attributes('src')).toBe('data:video/mp4;base64,AAAA')
    const audio = mountRender({ rawBody: 'AAAA', contentType: 'audio/mpeg' })
    expect(audio.find('audio').attributes('src')).toBe('data:audio/mpeg;base64,AAAA')
    expect(audio.text()).toContain('音频文件')
  })

  it('renders pdf iframe and falls back on error', async () => {
    const w = mountRender({ rawBody: 'JVBERi0=', contentType: 'application/pdf' })
    const frame = w.get('[data-testid="render-pdf-frame"]')
    expect(frame.attributes('src')).toBe('data:application/pdf;base64,JVBERi0=')
    await frame.trigger('error')
    expect(w.find('[data-testid="render-pdf-fallback"]').exists()).toBe(true)
    expect(w.text()).toContain('下载 PDF')
  })
})

describe('GHttpRenderView 外部动作与字体设置', () => {
  it('prefers injected services for saveFile and copyText', async () => {
    const saveFile = vi.fn()
    const copyText = vi.fn()
    const w = mountRender({
      rawBody: PLAIN_HTML,
      contentType: 'text/html; charset=utf-8',
      services: { saveFile, copyText }
    })
    await w.get('[data-testid="render-mode-source"]').trigger('click')
    await w.get('[data-testid="render-copy-source"]').trigger('click')
    expect(copyText).toHaveBeenCalledWith(PLAIN_HTML)

    await w.get('[data-testid="render-save-file"]').trigger('click')
    expect(saveFile).toHaveBeenCalledTimes(1)
    const [content, filename, mime] = saveFile.mock.calls[0] as [string, string, string]
    expect(content).toBe(PLAIN_HTML)
    expect(filename).toMatch(/^response-\d+\.html$/)
    expect(mime).toBe('text/html; charset=utf-8')
  })

  it('opens sanitized html in a new window', async () => {
    const write = vi.fn()
    const close = vi.fn()
    vi.spyOn(window, 'open').mockReturnValue({ document: { write, close } } as unknown as Window)
    const w = mountRender({ rawBody: SCRIPT_ONLY_HTML, contentType: 'text/html; charset=utf-8' })
    await w.get('[data-testid="render-open-new-tab"]').trigger('click')
    expect(window.open).toHaveBeenCalled()
    expect(write).toHaveBeenCalledTimes(1)
    expect(write.mock.calls[0][0]).not.toContain('<script')
    expect(close).toHaveBeenCalled()
  })

  it('applies fontSettings as css variables on root', () => {
    const w = mountRender({
      rawBody: JSON_RESP,
      fontSettings: { family: 'Sarasa Mono SC', size: 16, lineHeight: 1.5 }
    })
    const style = w.attributes('style') ?? ''
    expect(style).toContain('--g-render-font-family: Sarasa Mono SC')
    expect(style).toContain('--g-render-font-size: 16px')
    expect(style).toContain('--g-render-line-height: 24px')
  })

  it('refresh button re-renders preview without throwing', async () => {
    const w = mountRender({ rawBody: PLAIN_HTML, contentType: 'text/html; charset=utf-8' })
    await w.get('[data-testid="render-refresh"]').trigger('click')
    expect(w.find('[data-testid="g-http-render-frame"]').exists()).toBe(true)
  })
})
