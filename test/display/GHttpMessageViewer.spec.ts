// @vitest-environment happy-dom
import { DOMWrapper, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpMessageViewer from '@/components/ui/display/GHttpMessageViewer.vue'
import GHttpMessageTabHeader from '@/components/ui/display/GHttpMessageTabHeader.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const REQ = 'GET /api/users HTTP/1.1\r\nHost: example.com\r\n\r\n'
const RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1}'

function setInputValue(el: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

function mountViewer(props: Record<string, unknown> = {}) {
  return mount(GHttpMessageViewer, {
    global,
    props: {
      request: { content: REQ },
      response: { content: RESP },
      requestMeta: { method: 'GET', url: '/api/users', protocol: 'HTTP/1.1' },
      responseMeta: { status: 200, protocol: 'HTTP/1.1' },
      ...props
    }
  })
}

describe('GHttpMessageViewer 布局', () => {
  it('默认标签页布局：渲染标签头与请求面板', () => {
    const w = mountViewer()
    expect(w.find('[data-testid="g-http-tab-header"]').exists()).toBe(true)
    expect(w.find('[data-kind="request"]').exists()).toBe(true)
    expect(w.find('[data-kind="response"]').exists()).toBe(false)
  })

  it('切换标签显示响应面板', async () => {
    const w = mountViewer()
    await w.get('[data-tab-key="response"]').trigger('click')
    expect(w.find('[data-kind="response"]').exists()).toBe(true)
    expect(w.text()).toContain('HTTP/1.1 200 OK')
  })

  it('标签头显示方法/状态徽标与协议', () => {
    const w = mountViewer()
    expect(w.text()).toContain('GET')
    expect(w.text()).toContain('200')
    expect(w.text()).toContain('HTTP/1.1')
  })

  it('布局切换：左右布局渲染 GSplitter 双面板', async () => {
    const w = mountViewer({ layout: 'horizontal' })
    expect(w.find('.g-splitter--horizontal').exists()).toBe(true)
    expect(w.find('[data-kind="request"]').exists()).toBe(true)
    expect(w.find('[data-kind="response"]').exists()).toBe(true)
    // tabs 头不存在
    expect(w.find('[data-testid="g-http-tab-header"]').exists()).toBe(false)
  })

  it('上下布局渲染 vertical splitter', () => {
    const w = mountViewer({ layout: 'vertical' })
    expect(w.find('.g-splitter--vertical').exists()).toBe(true)
  })

  it('布局切换下拉 emit update:layout，菜单项为图标 + 文案', async () => {
    const w = mountViewer()
    await w.get('[data-testid="layout-switch-btn"]').trigger('click')
    for (const item of ['tabs', 'horizontal', 'vertical']) {
      const btn = w.get(`[data-layout="${item}"]`)
      expect(btn.find('svg').exists()).toBe(true)
      expect(btn.text().trim().length).toBeGreaterThan(0)
    }
    await w.get('[data-layout="horizontal"]').trigger('click')
    expect(w.emitted('update:layout')).toEqual([['horizontal']])
    expect(w.find('.g-splitter--horizontal').exists()).toBe(true)
  })

  it('分栏默认各占一半', () => {
    const w = mountViewer({ layout: 'horizontal' })
    expect(w.html()).toContain('width: 50%')
  })
})

describe('GHttpMessageViewer 参照对齐', () => {
  it('tabs 布局：工具条在顶部标签头内，面板视图行无工具条', async () => {
    const w = mountViewer()
    await w.vm.$nextTick()
    const header = w.get('[data-testid="g-http-tab-header"]')
    expect(header.find('[data-testid="send-to-btn"]').exists()).toBe(true)
    expect(header.find('[data-testid="view-options-btn"]').exists()).toBe(true)
    expect(header.find('[data-testid="export-btn"]').exists()).toBe(true)
    // 面板视图行不再放工具条，也无分栏面板头
    const panel = w.get('[data-testid="g-http-message-panel"]')
    expect(panel.find('.g-http-message-panel__viewbar [data-testid="g-http-toolbar"]').exists()).toBe(false)
    expect(panel.find('[data-testid="panel-header"]').exists()).toBe(false)
  })

  it('split 布局：每个面板有头部（类型+协议+---）与内嵌工具条', async () => {
    const w = mountViewer({ layout: 'horizontal' })
    await w.vm.$nextTick()
    const headers = w.findAll('[data-testid="panel-header"]')
    expect(headers).toHaveLength(2)
    expect(headers[0].text()).toContain('请求')
    expect(headers[0].text()).toContain('HTTP/1.1')
    expect(headers[0].text()).toContain('---')
    expect(headers[1].text()).toContain('响应')
    expect(headers[1].text()).toContain('200')
    // 工具条在面板头内
    expect(headers[0].find('[data-testid="send-to-btn"]').exists()).toBe(true)
    // 视图行无工具条
    expect(w.find('.g-http-message-panel__viewbar [data-testid="g-http-toolbar"]').exists()).toBe(false)
  })

  it('split 布局空数据面板头显示未选择请求', async () => {
    const w = mount(GHttpMessageViewer, { global, props: { layout: 'vertical' } })
    await w.vm.$nextTick()
    const headers = w.findAll('[data-testid="panel-header"]')
    expect(headers[0].text()).toContain('未选择请求')
    expect(headers[1].text()).toContain('暂无响应数据')
  })

  it('split 布局工具条事件带正确 kind', async () => {
    const w = mountViewer({ layout: 'horizontal' })
    await w.vm.$nextTick()
    const headers = w.findAll('[data-testid="panel-header"]')
    await headers[1].find('[data-testid="send-to-btn"]').trigger('click')
    await w.get('[data-target="decoder"]').trigger('click')
    expect(w.emitted('send-to')).toEqual([['decoder', { kind: 'response', content: RESP }]])
  })

  it('请求面板无「渲染」标签，响应面板有', async () => {
    const w = mountViewer()
    // 默认前台为请求
    const reqTabs = w.findAll('[data-view]').map(t => t.attributes('data-view'))
    expect(reqTabs).toEqual(['raw', 'pretty', 'hex'])
    await w.get('[data-tab-key="response"]').trigger('click')
    const respTabs = w.findAll('[data-view]').map(t => t.attributes('data-view'))
    expect(respTabs).toEqual(['raw', 'pretty', 'hex', 'render'])
  })

  it('顶栏状态区：空数据显示未选择请求，有数据显示方法+URL', async () => {
    const empty = mount(GHttpMessageViewer, { global, props: {} })
    expect(empty.get('[data-testid="tab-status"]').text()).toContain('未选择请求')
    expect(empty.get('[data-testid="tab-status"]').text()).toContain('HTTP/1.1')
    const w = mountViewer()
    expect(w.get('[data-testid="tab-status"]').text()).toContain('GET')
    expect(w.get('[data-testid="tab-status"]').text()).toContain('/api/users')
  })
})

describe('GHttpMessageViewer 单面板模式', () => {
  it('panels=request 只渲染请求面板且占满', () => {
    const w = mountViewer({ panels: 'request' })
    expect(w.find('[data-kind="request"]').exists()).toBe(true)
    expect(w.find('[data-kind="response"]').exists()).toBe(false)
    expect(w.find('[data-testid="g-http-tab-header"]').exists()).toBe(false)
    expect(w.find('[data-testid="layout-switch-btn"]').exists()).toBe(false)
    expect(w.find('.g-splitter').exists()).toBe(false)
  })

  it('panels=response 只渲染响应面板', () => {
    const w = mountViewer({ panels: 'response' })
    expect(w.find('[data-kind="response"]').exists()).toBe(true)
    expect(w.find('[data-kind="request"]').exists()).toBe(false)
  })
})

describe('GHttpMessageViewer 工具条事件', () => {
  it('发送到默认三项（编解码器/比较左/比较右）为图标 + 文案', async () => {
    const w = mountViewer()
    await w.vm.$nextTick()
    await w.get('[data-testid="send-to-btn"]').trigger('click')
    for (const target of ['decoder', 'comparer-left', 'comparer-right']) {
      const item = w.get(`[data-target="${target}"]`)
      expect(item.find('svg').exists()).toBe(true)
      expect(item.find('svg').element.childElementCount).toBeGreaterThan(0)
    }
    expect(w.get('[data-target="decoder"]').text()).toContain('编解码器')
    expect(w.get('[data-target="comparer-left"]').text()).toContain('左侧')
    expect(w.get('[data-target="comparer-right"]').text()).toContain('右侧')
  })

  it('发送到 emit send-to 带 kind 与 content，自定义目标缺省 icon 时按 id 回退图标', async () => {
    const w = mountViewer({ sendTargets: [{ id: 'decoder', label: '发送到编解码器' }, { id: 'custom', label: '发送到自定义' }] })
    await w.vm.$nextTick()
    await w.get('[data-testid="send-to-btn"]').trigger('click')
    expect(w.get('[data-target="decoder"]').find('svg').exists()).toBe(true)
    expect(w.get('[data-target="custom"]').find('svg').exists()).toBe(true)
    await w.get('[data-target="decoder"]').trigger('click')
    expect(w.emitted('send-to')).toEqual([['decoder', { kind: 'request', content: REQ }]])
  })

  it('导出 emit export；copy 走剪贴板兜底', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mountViewer()
    await w.vm.$nextTick()
    await w.get('[data-testid="export-btn"]').trigger('click')
    await w.get('[data-export="copy"]').trigger('click')
    expect(w.emitted('export')).toEqual([['copy', { kind: 'request', content: REQ }]])
    expect(writeText).toHaveBeenCalledWith(REQ)
  })

  it('视图选项切换行号显示', async () => {
    const w = mountViewer()
    await w.vm.$nextTick()
    expect(w.find('.g-http-view__gutter').exists()).toBe(true)
    await w.get('[data-testid="view-options-btn"]').trigger('click')
    await w.get('[data-testid="toggle-linenumbers"]').trigger('click')
    expect(w.find('.g-http-view__gutter').exists()).toBe(false)
  })

  it('视图选项只留一个字体设置入口，内置字体弹窗调整字号/行高/字体生效', async () => {
    const w = mountViewer({ panels: 'request' })
    await w.vm.$nextTick()
    await w.get('[data-testid="view-options-btn"]').trigger('click')
    expect(w.findAll('[data-font-size]')).toHaveLength(0)
    expect(w.findAll('[data-testid="open-font-settings"]')).toHaveLength(1)
    await w.get('[data-testid="open-font-settings"]').trigger('click')
    await w.vm.$nextTick()
    const sizeInput = document.body.querySelector<HTMLInputElement>('[data-testid="font-size-input"]')!
    expect(sizeInput).toBeTruthy()
    await new DOMWrapper(sizeInput).setValue('16')
    await new DOMWrapper(document.body.querySelector('[data-testid="font-family-select"]')!).setValue('Fira Code')
    await new DOMWrapper(document.body.querySelector('[data-testid="font-line-height-input"]')!).setValue('1.6')
    await w.vm.$nextTick()
    document.body.querySelector<HTMLButtonElement>('[data-testid="font-settings-save"]')!.click()
    await w.vm.$nextTick()
    await w.vm.$nextTick()
    const style = w.get('.g-http-view').attributes('style')
    expect(style).toContain('--g-http-font-size: 16px')
    expect(style).toContain('--g-http-line-height: 26px')
    expect(style).toContain('Fira Code')
    expect(document.body.querySelector('[data-testid="font-settings-body"]')).toBeNull()
    w.unmount()
    document.body.innerHTML = ''
  })

  it('滚轮缩放与字体设置弹窗同步，双面板互不影响', async () => {
    const w = mountViewer({ layout: 'horizontal' })
    await w.vm.$nextTick()
    const contents = w.findAll('.g-http-message-panel__content')
    expect(contents).toHaveLength(2)
    const fontSizeOf = (kind: string) =>
      w.get(`[data-kind="${kind}"]`).get('.g-http-view').attributes('style')

    await contents[0].trigger('wheel', { ctrlKey: true, deltaY: -100 })
    expect(fontSizeOf('request')).toContain('--g-http-font-size: 14px')
    expect(fontSizeOf('response')).toContain('--g-http-font-size: 13px')

    await w.get('[data-testid="view-options-btn"]').trigger('click')
    await w.get('[data-testid="open-font-settings"]').trigger('click')
    await w.vm.$nextTick()
    const sizeInput = document.body.querySelector<HTMLInputElement>('[data-testid="font-size-input"]')!
    expect(sizeInput.value).toBe('14')
    setInputValue(sizeInput, '18')
    await w.vm.$nextTick()
    document.body.querySelector<HTMLButtonElement>('[data-testid="font-settings-save"]')!.click()
    await w.vm.$nextTick()
    await w.vm.$nextTick()
    expect(fontSizeOf('request')).toContain('--g-http-font-size: 18px')
    expect(fontSizeOf('response')).toContain('--g-http-font-size: 13px')
    w.unmount()
    document.body.innerHTML = ''
  })

  it('wheelZoom=false 透传到分栏面板', async () => {
    const w = mountViewer({ layout: 'horizontal', wheelZoom: false })
    await w.vm.$nextTick()
    const contents = w.findAll('.g-http-message-panel__content')
    await contents[0].trigger('wheel', { ctrlKey: true, deltaY: -100 })
    for (const view of w.findAll('.g-http-view')) {
      expect(view.attributes('style')).toContain('--g-http-font-size: 13px')
    }
  })
})

describe('GHttpMessageTabHeader 拖拽换位', () => {
  function mockTabRects(w: ReturnType<typeof mount>) {
    const tabs = w.findAll('[data-tab-key]')
    const rects = [
      { left: 0, width: 100 },
      { left: 100, width: 100 }
    ]
    tabs.forEach((tab, i) => {
      vi.spyOn(tab.element, 'getBoundingClientRect').mockReturnValue({
        ...rects[i],
        top: 0, right: rects[i].left + rects[i].width, bottom: 30, height: 30, x: rects[i].left, y: 0, toJSON: () => ({})
      } as DOMRect)
    })
    return tabs
  }

  it('鼠标拖过相邻中线交换顺序', async () => {
    const w = mount(GHttpMessageTabHeader, {
      global,
      props: { modelValue: 'request', order: ['request', 'response'] },
      attachTo: document.body
    })
    mockTabRects(w)
    await w.get('[data-tab-key="request"]').trigger('mousedown', { button: 0, clientX: 50 })
    // 模拟拖过 response 中线（>150）
    const moveEvent = new MouseEvent('mousemove', { clientX: 180 })
    // 拖动中 request 的 rect 应跟随指针——mock 为跟随
    const reqTab = w.get('[data-tab-key="request"]')
    vi.spyOn(reqTab.element, 'getBoundingClientRect').mockReturnValue({
      left: 160, width: 100, top: 0, right: 260, bottom: 30, height: 30, x: 160, y: 0, toJSON: () => ({})
    } as DOMRect)
    window.dispatchEvent(moveEvent)
    expect(w.emitted('update:order')).toEqual([[['response', 'request']]])
    window.dispatchEvent(new MouseEvent('mouseup'))
    w.unmount()
  })

  it('键盘右移交换顺序（a11y）', async () => {
    const w = mount(GHttpMessageTabHeader, {
      global,
      props: { modelValue: 'request', order: ['request', 'response'] }
    })
    await w.get('[data-tab-key="request"]').trigger('keydown.right')
    expect(w.emitted('update:order')).toEqual([[['response', 'request']]])
  })
})
