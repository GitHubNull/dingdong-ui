// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { i18n } from '@/i18n'
import GHttpMessageViewer from '@/components/ui/display/GHttpMessageViewer.vue'
import GHttpMessageToolbar from '@/components/ui/display/GHttpMessageToolbar.vue'
import GHttpPrettyView from '@/components/ui/display/GHttpPrettyView.vue'
import { createHttpViewerState } from '@/components/ui/display/composables/useHttpViewerState'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const REQ = 'GET /api/users HTTP/1.1\r\nHost: example.com\r\n\r\n'
const RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1}'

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

describe('GHttpMessageViewer 扩展能力', () => {
  it('按侧视图与按侧 extraViews：仅请求面板出现 pipeline 页签并可切换', async () => {
    const w = mountViewer({
      editable: false,
      requestView: 'raw',
      responseView: 'pretty',
      extraViewsByKind: {
        request: [{ id: 'pipeline', label: '流水线' }],
        response: []
      }
    })
    const requestPanel = w.get('[data-kind="request"]')
    expect(requestPanel.findAll('[data-view]').map(t => t.attributes('data-view'))).toContain('pipeline')
    expect(requestPanel.find('[data-view="raw"]').classes()).toContain('g-http-view-tabs__item--active')
    expect(requestPanel.find('.g-http-raw-view').exists()).toBe(true)

    await requestPanel.get('[data-view="pipeline"]').trigger('click')
    expect(w.emitted('update:requestView')?.slice(-1)[0]).toEqual(['pipeline'])
    expect(w.emitted('update:view')?.slice(-1)[0]).toEqual(['pipeline'])
    expect(requestPanel.find('.g-http-raw-view').exists()).toBe(true)

    await w.get('[data-tab-key="response"]').trigger('click')
    const responsePanel = w.get('[data-kind="response"]')
    const responseTabs = responsePanel.findAll('[data-view]').map(t => t.attributes('data-view'))
    expect(responseTabs).not.toContain('pipeline')
    expect(responsePanel.find('[data-view="pretty"]').classes()).toContain('g-http-view-tabs__item--active')
    expect(responsePanel.find('.g-http-pretty-view').exists()).toBe(true)
  })

  it('keepAlive：标签页布局下两侧面板 v-show 保活', async () => {
    const w = mountViewer({ keepAlive: true })
    expect(w.find('[data-kind="request"]').exists()).toBe(true)
    expect(w.find('[data-kind="response"]').exists()).toBe(true)
    expect((w.get('[data-kind="response"]').element as HTMLElement).style.display).toBe('none')
    await w.get('[data-tab-key="response"]').trigger('click')
    expect((w.get('[data-kind="request"]').element as HTMLElement).style.display).toBe('none')
    expect((w.get('[data-kind="response"]').element as HTMLElement).style.display).toBe('')
  })

  it('activeTab v-model 与更新事件', async () => {
    const w = mountViewer({ activeTab: 'response' })
    expect(w.find('[data-kind="response"]').exists()).toBe(true)
    await w.get('[data-tab-key="request"]').trigger('click')
    expect(w.emitted('update:activeTab')?.slice(-1)[0]).toEqual(['request'])
  })

  it('contextMenu=custom 时阻止内置环形菜单并回传坐标与侧', async () => {
    const w = mountViewer({ contextMenu: 'custom' })
    await w.get('.g-http-message-panel__content').trigger('contextmenu')
    await nextTick()
    const payload = w.emitted('context-menu')?.[0]?.[0] as { x: number; y: number; kind: string }
    expect(payload.kind).toBe('request')
    expect(document.body.querySelector('.g-radial-menu__panel')).toBeNull()
    w.unmount()
  })

  it('contextMenu=library 时右键打开内置环形菜单', async () => {
    const w = mountViewer()
    await w.get('.g-http-message-panel__content').trigger('contextmenu')
    await nextTick()
    expect(document.body.querySelector('.g-radial-menu__panel')).not.toBeNull()
    w.unmount()
  })

  it('fontSettings 驱动字号/字体并支持工具栏字体设置入口', async () => {
    const fontSettings = { family: 'Fira Code', size: 15, lineHeight: 1.5 }
    const w = mountViewer({ fontSettings })
    await nextTick()
    const raw = w.get('.g-http-view')
    const style = raw.attributes('style') ?? ''
    expect(style).toContain('Fira Code')
    expect(style).toContain('--g-http-font-size: 15px')
    expect(style).toContain('--g-http-line-height: 23px')
    const toolbar = w.getComponent(GHttpMessageToolbar)
    expect(toolbar.props('fontSettings')).toEqual(fontSettings)
    toolbar.vm.$emit('open-font-settings')
    expect(w.emitted('open-font-settings')).toHaveLength(1)
  })

  it('无论是否提供 fontSettings，工具栏都只展示一个字体设置菜单入口', async () => {
    const state = createHttpViewerState()
    const without = mount(GHttpMessageToolbar, { global, props: { state, fontSettings: null } })
    await without.get('[data-testid="view-options-btn"]').trigger('click')
    expect(without.findAll('[data-testid="open-font-settings"]')).toHaveLength(1)
    expect(without.findAll('[data-font-size]')).toHaveLength(0)
    without.unmount()

    const withFont = mount(GHttpMessageToolbar, {
      global,
      props: { state, fontSettings: { family: 'Fira Code', size: 15, lineHeight: 1.5 } }
    })
    await withFont.get('[data-testid="view-options-btn"]').trigger('click')
    expect(withFont.findAll('[data-testid="open-font-settings"]')).toHaveLength(1)
    expect(withFont.findAll('[data-font-size]')).toHaveLength(0)
    withFont.unmount()
  })

  it('字体设置入口：外部 fontSettings 走事件，未提供时打开内置弹窗且两者均不铺字号档位', async () => {
    const w = mountViewer({ fontSettings: { family: 'Fira Code', size: 15, lineHeight: 1.5 } })
    await nextTick()
    await w.get('[data-testid="view-options-btn"]').trigger('click')
    expect(w.find('[data-font-size]').exists()).toBe(false)
    expect(w.findAll('[data-testid="open-font-settings"]')).toHaveLength(1)
    expect(w.find('[data-testid="toggle-wordwrap"]').exists()).toBe(true)
    await w.get('[data-testid="open-font-settings"]').trigger('click')
    await nextTick()
    expect(w.emitted('open-font-settings')).toHaveLength(1)
    expect(document.body.querySelector('[data-testid="font-settings-body"]')).toBeNull()
    w.unmount()

    const plain = mountViewer()
    await nextTick()
    await plain.get('[data-testid="view-options-btn"]').trigger('click')
    expect(plain.findAll('[data-font-size]')).toHaveLength(0)
    expect(plain.findAll('[data-testid="open-font-settings"]')).toHaveLength(1)
    await plain.get('[data-testid="open-font-settings"]').trigger('click')
    await nextTick()
    expect(document.body.querySelector('[data-testid="font-settings-body"]')).toBeTruthy()
    expect(plain.find('[data-testid="toggle-wordwrap"]').exists()).toBe(false)
    document.body.querySelector<HTMLButtonElement>('[data-testid="font-settings-cancel"]')!.click()
    await nextTick()
    await nextTick()
    plain.unmount()
    document.body.innerHTML = ''
  })

  it('meta.badges 渲染到标签头与分栏面板头', async () => {
    const reqMeta = { method: 'GET', url: '/api/users', protocol: 'HTTP/1.1', badges: ['已解码'] }
    const tabs = mountViewer({ requestMeta: reqMeta })
    expect(tabs.get('[data-testid="g-http-tab-header"]').text()).toContain('已解码')
    const split = mountViewer({ layout: 'horizontal', requestMeta: reqMeta })
    const header = split.get('[data-kind="request"] [data-testid="panel-header"]')
    expect(header.text()).toContain('已解码')
  })

  it('GHttpPrettyView editable：复用高亮编辑层并回传编辑文本', async () => {
    const content = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1}'
    const w = mount(GHttpPrettyView, { global, props: { content, editable: true } })
    await nextTick()
    expect(w.find('.g-http-raw-view').exists()).toBe(true)
    const editor = w.get('[data-testid="g-http-editor"]')
    const value = (editor.element as HTMLTextAreaElement).value
    expect(value).toContain('{\n  "a": 1\n}')
    ;(editor.element as HTMLTextAreaElement).value = 'edited pretty'
    await editor.trigger('input')
    expect(w.emitted('update:content')?.slice(-1)[0]).toEqual(['edited pretty'])
  })
})
