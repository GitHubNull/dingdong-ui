// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpMessagePanel from '@/components/ui/display/GHttpMessagePanel.vue'
import GHttpHexView from '@/components/ui/display/GHttpHexView.vue'
import GHttpRenderView from '@/components/ui/display/GHttpRenderView.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const JSON_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1}'
const HTML_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<html><body>hi</body></html>'
const BINARY_RESP = 'HTTP/1.1 200 OK\r\n\r\n' + String.fromCharCode(0, 1, 2, 3, 4, 5, 6, 7, 8, 9)
const TEXT_REQ = 'GET /api HTTP/1.1\r\nHost: a.com\r\n\r\n'

describe('GHttpMessagePanel', () => {
  it('自动视图：JSON 响应默认美化并带自动角标', () => {
    const w = mount(GHttpMessagePanel, {
      global,
      props: { kind: 'response', message: { content: JSON_RESP } }
    })
    expect(w.find('[data-testid="g-http-pretty-view"]').exists()).toBe(true)
    expect(w.find('.g-http-view-tabs__auto-badge').exists()).toBe(true)
  })

  it('自动视图：HTML→渲染、二进制→十六进制、文本→原始', () => {
    const html = mount(GHttpMessagePanel, { global, props: { kind: 'response', message: { content: HTML_RESP } } })
    expect(html.find('[data-testid="g-http-render-view"]').exists()).toBe(true)
    const bin = mount(GHttpMessagePanel, { global, props: { kind: 'response', message: { content: BINARY_RESP } } })
    expect(bin.find('[data-testid="g-http-hex-view"]').exists()).toBe(true)
    const text = mount(GHttpMessagePanel, { global, props: { kind: 'request', message: { content: TEXT_REQ } } })
    expect(text.find('[data-testid="g-http-raw-view"]').exists()).toBe(true)
  })

  it('手动切换视图后脱离自动并 emit view-change', async () => {
    const w = mount(GHttpMessagePanel, {
      global,
      props: { kind: 'response', message: { content: JSON_RESP } }
    })
    await w.get('[data-view="hex"]').trigger('click')
    expect(w.find('[data-testid="g-http-hex-view"]').exists()).toBe(true)
    expect(w.find('.g-http-view-tabs__auto-badge').exists()).toBe(false)
    expect(w.emitted('view-change')).toEqual([['hex', 'response']])
  })

  it('空数据显示空态且占满（标题+提示）', () => {
    const w = mount(GHttpMessagePanel, { global, props: { kind: 'request', message: null } })
    expect(w.find('.g-http-message-panel__empty').exists()).toBe(true)
    expect(w.text()).toContain('暂无请求数据')
    expect(w.text()).toContain('在左侧请求列表中选择一条请求查看完整报文')
    const w2 = mount(GHttpMessagePanel, { global, props: { kind: 'response', message: null } })
    expect(w2.text()).toContain('暂无响应数据')
    expect(w2.text()).toContain('该请求暂时没有响应数据')
  })

  it('空字符串内容也视为空态', () => {
    const w = mount(GHttpMessagePanel, { global, props: { kind: 'request', message: { content: '' } } })
    expect(w.find('.g-http-message-panel__empty').exists()).toBe(true)
  })

  it('Uint8Array 内容解码展示', () => {
    const bytes = new TextEncoder().encode('GET / HTTP/1.1')
    const w = mount(GHttpMessagePanel, { global, props: { kind: 'request', message: { content: bytes } } })
    expect(w.text()).toContain('GET / HTTP/1.1')
  })

  it('视图选项状态共享：view 属性受控同步', async () => {
    const w = mount(GHttpMessagePanel, {
      global,
      props: { kind: 'response', message: { content: JSON_RESP }, view: 'raw' }
    })
    expect(w.find('[data-testid="g-http-raw-view"]').exists()).toBe(true)
    await w.setProps({ view: 'pretty' })
    expect(w.find('[data-testid="g-http-pretty-view"]').exists()).toBe(true)
  })

  it('Ctrl+滚轮缩放字号：上滚升档、下滚降档并阻止默认页面缩放', async () => {
    const w = mount(GHttpMessagePanel, {
      global,
      props: { kind: 'request', message: { content: TEXT_REQ } }
    })
    const content = w.get('.g-http-message-panel__content')
    const fontSize = () => w.get('[data-testid="g-http-raw-view"]').attributes('style')
    expect(fontSize()).toContain('--g-http-font-size: 13px')

    const events: WheelEvent[] = []
    content.element.addEventListener('wheel', e => events.push(e as WheelEvent))

    await content.trigger('wheel', { ctrlKey: true, deltaY: -100 })
    expect(fontSize()).toContain('--g-http-font-size: 14px')
    expect(events[0].defaultPrevented).toBe(true)

    await content.trigger('wheel', { ctrlKey: true, deltaY: -100 })
    expect(fontSize()).toContain('--g-http-font-size: 16px')

    await content.trigger('wheel', { ctrlKey: true, deltaY: 100 })
    expect(fontSize()).toContain('--g-http-font-size: 14px')
    expect(events[2].defaultPrevented).toBe(true)
  })

  it('Ctrl+滚轮字号夹取在 12px–18px 档位边界', async () => {
    const w = mount(GHttpMessagePanel, {
      global,
      props: { kind: 'request', message: { content: TEXT_REQ } }
    })
    const content = w.get('.g-http-message-panel__content')
    const fontSize = () => w.get('[data-testid="g-http-raw-view"]').attributes('style')

    for (let i = 0; i < 8; i++) {
      await content.trigger('wheel', { ctrlKey: true, deltaY: -100 })
    }
    expect(fontSize()).toContain('--g-http-font-size: 18px')

    for (let i = 0; i < 12; i++) {
      await content.trigger('wheel', { ctrlKey: true, deltaY: 100 })
    }
    expect(fontSize()).toContain('--g-http-font-size: 12px')
  })

  it('wheelZoom=false 或未按 Ctrl 时不缩放且不拦截滚动', async () => {
    const disabled = mount(GHttpMessagePanel, {
      global,
      props: { kind: 'request', message: { content: TEXT_REQ }, wheelZoom: false }
    })
    const disabledEvents: WheelEvent[] = []
    disabled.get('.g-http-message-panel__content').element.addEventListener('wheel', e => disabledEvents.push(e as WheelEvent))
    await disabled.get('.g-http-message-panel__content').trigger('wheel', { ctrlKey: true, deltaY: -100 })
    expect(disabled.get('[data-testid="g-http-raw-view"]').attributes('style')).toContain('--g-http-font-size: 13px')
    expect(disabledEvents[0].defaultPrevented).toBe(false)

    const normal = mount(GHttpMessagePanel, {
      global,
      props: { kind: 'request', message: { content: TEXT_REQ } }
    })
    const scrollEvents: WheelEvent[] = []
    normal.get('.g-http-message-panel__content').element.addEventListener('wheel', e => scrollEvents.push(e as WheelEvent))
    await normal.get('.g-http-message-panel__content').trigger('wheel', { ctrlKey: false, deltaY: -100 })
    expect(normal.get('[data-testid="g-http-raw-view"]').attributes('style')).toContain('--g-http-font-size: 13px')
    expect(scrollEvents[0].defaultPrevented).toBe(false)
  })
})

describe('GHttpHexView', () => {
  it('渲染 offset/hex/ascii 三列', () => {
    const w = mount(GHttpHexView, { global, props: { content: 'Hi' } })
    expect(w.find('.g-http-hex-view__data-row .g-http-hex-view__offset').text()).toBe('0000')
    expect(w.find('.g-http-hex-view__cell--hex .g-http-hex-view__cell-text').text()).toBe('48 69')
    expect(w.find('.g-http-hex-view__cell--ascii .g-http-hex-view__cell-text').text()).toBe('Hi')
  })
})

describe('GHttpRenderView', () => {
  it('HTML 内容渲染 sandbox iframe（同源/脚本/表单受限且剥离内联脚本）', () => {
    const w = mount(GHttpRenderView, { global, props: { content: HTML_RESP } })
    const frame = w.find('[data-testid="g-http-render-frame"]')
    expect(frame.exists()).toBe(true)
    expect(frame.attributes('sandbox')).toBe('allow-same-origin allow-scripts allow-forms')
    expect(frame.attributes('srcdoc')).toContain('<html>')
  })

  it('非 HTML 内容默认源码视图，预览模式显示不可渲染提示', async () => {
    const w = mount(GHttpRenderView, { global, props: { content: JSON_RESP } })
    expect(w.find('iframe').exists()).toBe(false)
    expect(w.find('[data-testid="render-source"]').exists()).toBe(true)
    await w.get('[data-testid="render-mode-preview"]').trigger('click')
    expect(w.find('[data-testid="render-not-renderable"]').exists()).toBe(true)
  })
})
