// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpMessagePanel from '@/components/ui/display/GHttpMessagePanel.vue'
import GHttpMessageViewer from '@/components/ui/display/GHttpMessageViewer.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const JSON_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"a":1,"b":{"c":2}}'
const TEXT_REQ = 'GET /api HTTP/1.1\r\nHost: example.com\r\n\r\nhello body hello'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function mountPanel(props: Record<string, unknown> = {}) {
  return mount(GHttpMessagePanel, {
    global,
    attachTo: document.body,
    props: { kind: 'response', message: { content: JSON_RESP }, ...props }
  })
}

describe('GHttpMessagePanel 搜索集成', () => {
  it('搜索命中并高亮，emit search-state', async () => {
    const w = mountPanel()
    await w.get('[data-testid="search-input"]').setValue('c')
    await new Promise(r => setTimeout(r, 250))
    await w.vm.$nextTick()
    const state = w.emitted('search-state')
    expect(state).toBeTruthy()
    expect(state![state!.length - 1][0]).toMatchObject({ query: 'c', matchCount: expect.any(Number) })
    expect((state![state!.length - 1][0] as { matchCount: number }).matchCount).toBeGreaterThan(0)
    expect(w.find('.g-http-view__match').exists()).toBe(true)
    w.unmount()
  })

  it('上/下匹配切换 active 高亮', async () => {
    const w = mount(GHttpMessagePanel, { global, attachTo: document.body, props: { kind: 'request', message: { content: TEXT_REQ } } })
    await w.get('[data-testid="search-input"]').setValue('hello')
    await new Promise(r => setTimeout(r, 250))
    await w.vm.$nextTick()
    expect(w.findAll('.g-http-view__match--active')).toHaveLength(1)
    await w.get('[data-testid="search-next"]').trigger('click')
    // 下一个匹配被激活（仍是 1 个 active，但位置变化）
    const actives = w.findAll('.g-http-view__match--active')
    expect(actives).toHaveLength(1)
    w.unmount()
  })

  it('searchDefaults 注入默认搜索配置', async () => {
    const w = mountPanel({ searchDefaults: { caseSensitive: true } })
    await w.get('[data-testid="search-input"]').setValue('A')
    await new Promise(r => setTimeout(r, 250))
    await w.vm.$nextTick()
    // 区分大小写：JSON 里的 "a" 不匹配大写 A
    const state = w.emitted('search-state')
    expect(state![state!.length - 1][0]).toMatchObject({ matchCount: 0 })
    w.unmount()
  })
})

describe('GHttpMessagePanel 右键菜单', () => {
  it('contextmenu 打开环形菜单，编解码项在有选区时可用', async () => {
    const w = mountPanel()
    const sel = { toString: () => 'hello' }
    vi.spyOn(window, 'getSelection').mockReturnValue(sel as unknown as Selection)
    await w.get('.g-http-message-panel__content').trigger('contextmenu')
    await w.vm.$nextTick()
    const menu = document.body.querySelector('.g-radial-menu__panel')
    expect(menu).toBeTruthy()
    const encodeSector = document.body.querySelector('path[aria-label="编解码 · 编码"]')
    expect(encodeSector).toBeTruthy()
    expect(encodeSector!.getAttribute('aria-disabled')).toBeFalsy()
    w.unmount()
  })

  it('无选区时编解码项禁用', async () => {
    const w = mountPanel()
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => '' } as unknown as Selection)
    await w.get('.g-http-message-panel__content').trigger('contextmenu')
    await w.vm.$nextTick()
    const encodeSector = document.body.querySelector('path[aria-label="编解码 · 编码"]')
    expect(encodeSector).toBeTruthy()
    expect(encodeSector!.getAttribute('aria-disabled')).toBe('true')
    w.unmount()
  })

  it('选择 Base64 编码后弹出结果弹窗', async () => {
    const w = mountPanel()
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'hello' } as unknown as Selection)
    await w.get('.g-http-message-panel__content').trigger('contextmenu')
    await w.vm.$nextTick()
    // 点击父项展开子环
    const encodeSector = document.body.querySelector('path[aria-label="编解码 · 编码"]')!
    encodeSector.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await w.vm.$nextTick()
    const base64 = document.body.querySelector('path[aria-label="Base64"]')
    expect(base64).toBeTruthy()
    base64!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await w.vm.$nextTick()
    expect(document.body.textContent).toContain('aGVsbG8=')
    w.unmount()
  })

  it('美化视图选中节点后右键菜单出现 JSONPath 筛选项', async () => {
    const w = mountPanel()
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => '' } as unknown as Selection)
    // 选中一个折叠节点
    await w.find('.g-http-view__fold-toggle').trigger('click')
    await w.get('.g-http-message-panel__content').trigger('contextmenu')
    await w.vm.$nextTick()
    const filterItem = document.body.querySelector('path[aria-label="JSONPath 筛选"]')
    expect(filterItem).toBeTruthy()
    filterItem!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await w.vm.$nextTick()
    // 弹窗打开且表达式反推为 $
    const input = document.querySelector('[data-testid="path-expression"]') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.value).toBe('$')
    w.unmount()
  })
})

describe('GHttpMessageViewer 快捷键', () => {
  it('ctrl+f 打开前台面板搜索栏', async () => {
    const w = mount(GHttpMessageViewer, {
      global,
      attachTo: document.body,
      props: {
        request: { content: TEXT_REQ },
        response: { content: JSON_RESP }
      }
    })
    await w.get('[data-testid="g-http-message-viewer"]').trigger('keydown', { key: 'f', ctrlKey: true })
    await w.vm.$nextTick()
    await new Promise(r => setTimeout(r, 10))
    expect(w.find('.g-http-search-bar__body').exists()).toBe(true)
    const input = w.find('[data-testid="search-input"]')
    expect(document.activeElement).toBe(input.element)
    w.unmount()
  })

  it('shortcut="" 禁用快捷键', async () => {
    const w = mount(GHttpMessageViewer, {
      global,
      attachTo: document.body,
      props: {
        request: { content: TEXT_REQ },
        response: { content: JSON_RESP },
        shortcut: ''
      }
    })
    await w.get('[data-testid="g-http-message-viewer"]').trigger('keydown', { key: 'f', ctrlKey: true })
    // 快捷键禁用：搜索栏仍展开（常态），但输入框未被聚焦
    const input = w.find('[data-testid="search-input"]')
    expect(document.activeElement).not.toBe(input.element)
    w.unmount()
  })
})
