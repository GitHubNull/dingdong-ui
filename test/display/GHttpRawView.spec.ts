// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpRawView from '@/components/ui/display/GHttpRawView.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

const REQUEST = 'GET /api/users?page=1 HTTP/1.1\r\nHost: example.com\r\nAccept: application/json\r\n\r\n{"q":"test"}'

describe('GHttpRawView', () => {
  it('渲染请求行高亮 token（method/url/protocol）', () => {
    const w = mount(GHttpRawView, { global, props: { content: REQUEST } })
    expect(w.find('.g-http-view__tok--method').text()).toBe('GET')
    expect(w.find('.g-http-view__tok--url').text()).toBe('/api/users?page=1')
    expect(w.find('.g-http-view__tok--protocol').text()).toBe('HTTP/1.1')
  })

  it('渲染 header 高亮与 JSON body key', () => {
    const w = mount(GHttpRawView, { global, props: { content: REQUEST } })
    expect(w.find('.g-http-view__tok--header-name').text()).toBe('Host')
    expect(w.find('.g-http-view__tok--json-key').exists()).toBe(true)
  })

  it('行号默认显示，showLineNumbers=false 隐藏', () => {
    const withGutter = mount(GHttpRawView, { global, props: { content: REQUEST } })
    expect(withGutter.find('.g-http-view__gutter').exists()).toBe(true)
    const without = mount(GHttpRawView, { global, props: { content: REQUEST, showLineNumbers: false } })
    expect(without.find('.g-http-view__gutter').exists()).toBe(false)
  })

  it('行数与行号正确（\\r\\n 与内容行）', () => {
    const w = mount(GHttpRawView, { global, props: { content: REQUEST } })
    const rows = w.findAll('.g-http-view__row')
    expect(rows).toHaveLength(5)
    expect(rows[0].find('.g-http-view__gutter').text()).toBe('1')
    expect(rows[4].find('.g-http-view__gutter').text()).toBe('5')
  })

  it('行号槽按位数输出紧凑宽度变量（2 位 2ch、4 位 4ch）', () => {
    const small = mount(GHttpRawView, { global, props: { content: REQUEST } })
    expect(small.get('[data-testid="g-http-raw-view"]').attributes('style')).toContain('--g-http-gutter-width: calc(2ch + 1rem)')
    const big = mount(GHttpRawView, { global, props: { content: Array.from({ length: 1200 }, (_, i) => `line ${i}`).join('\n') } })
    expect(big.get('[data-testid="g-http-raw-view"]').attributes('style')).toContain('--g-http-gutter-width: calc(4ch + 1rem)')
  })

  it('点击行号槽复制按钮复制当前行内容并显示完成态', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mount(GHttpRawView, { global, props: { content: REQUEST } })
    const secondRow = w.findAll('.g-http-view__row')[1]
    await secondRow.get('[data-testid="copy-line"]').trigger('click')
    expect(writeText).toHaveBeenCalledWith('Host: example.com')
    await vi.waitFor(() => {
      expect(secondRow.get('[data-testid="copy-line"]').classes()).toContain('g-http-view__copy--done')
    })
  })

  it('编辑态（含软换行）下行号槽仍可悬停复制当前行', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mount(GHttpRawView, { global, props: { content: REQUEST, editable: true } })
    expect(w.find('.g-http-view__gutter').exists()).toBe(true)
    // 编辑层 padding-left 跟随 --g-http-gutter-width（与行号槽同宽 + 0.5rem），happy-dom 不序列化 var() 声明，改断言 gutter 类
    expect(w.get('[data-testid="g-http-editor"]').classes()).toContain('g-http-view__editor--gutter')
    const secondRow = w.findAll('.g-http-view__row')[1]
    await secondRow.get('[data-testid="copy-line"]').trigger('click')
    expect(writeText).toHaveBeenCalledWith('Host: example.com')

    const wrapped = mount(GHttpRawView, { global, props: { content: REQUEST, editable: true, wordWrap: true } })
    expect(wrapped.find('[data-testid="g-http-editor"]').classes()).toContain('g-http-view__editor--wrap')
    expect(wrapped.findAll('[data-testid="copy-line"]').length).toBeGreaterThan(0)
    await wrapped.findAll('[data-testid="copy-line"]')[1].trigger('click')
    expect(writeText).toHaveBeenCalledTimes(2)
  })

  it('showWhitespace 时行尾渲染换行符标记', () => {
    const w = mount(GHttpRawView, { global, props: { content: REQUEST, showWhitespace: true } })
    expect(w.findAll('.g-http-view__eol').length).toBe(5)
  })

  it('wordWrap 切换容器 class', () => {
    const w = mount(GHttpRawView, { global, props: { content: REQUEST, wordWrap: true } })
    expect(w.classes()).toContain('g-http-view--wrap')
  })

  it('搜索匹配高亮与 active 高亮', () => {
    const w = mount(GHttpRawView, {
      global,
      props: {
        content: REQUEST,
        searchMatches: [
          { start: 4, end: 8, line: 1, column: 4 },
          { start: 30, end: 34, line: 2, column: 6 }
        ],
        activeMatch: { start: 30, end: 34, line: 2, column: 6 }
      }
    })
    const matches = w.findAll('.g-http-view__match')
    expect(matches.length).toBeGreaterThanOrEqual(2)
    expect(w.find('.g-http-view__match--active').exists()).toBe(true)
  })

  it('超阈值且无软换行时启用虚拟滚动', () => {
    const content = Array.from({ length: 50 }, (_, i) => `line ${i}`).join('\n')
    const w = mount(GHttpRawView, { global, props: { content, virtualThreshold: 10 } })
    expect(w.find('.g-virtual-scroller').exists()).toBe(true)
    // 软换行时降级非虚拟
    const wrapped = mount(GHttpRawView, { global, props: { content, virtualThreshold: 10, wordWrap: true } })
    expect(wrapped.find('.g-virtual-scroller').exists()).toBe(false)
    expect(wrapped.findAll('.g-http-view__row')).toHaveLength(50)
  })

  it('响应报文状态行高亮', () => {
    const w = mount(GHttpRawView, {
      global,
      props: { content: 'HTTP/1.1 200 OK\r\nContent-Length: 0\r\n\r\n', kind: 'response' }
    })
    expect(w.find('.g-http-view__tok--status').text()).toBe('200')
    expect(w.find('.g-http-view__tok--status-text').text()).toBe('OK')
  })
})

describe('GHttpRawView 空间撑满', () => {
  it('非虚拟分支渲染填充区（filler）且行号槽随行号开关', () => {
    const w = mount(GHttpRawView, { global, props: { content: 'GET / HTTP/1.1' } })
    const filler = w.find('[data-testid="g-http-view-filler"]')
    expect(filler.exists()).toBe(true)
    expect(filler.find('.g-http-view__filler-gutter').exists()).toBe(true)
    const noGutter = mount(GHttpRawView, { global, props: { content: 'GET / HTTP/1.1', showLineNumbers: false } })
    expect(noGutter.find('.g-http-view__filler-gutter').exists()).toBe(false)
  })

  it('编辑态点击填充区聚焦编辑器', async () => {
    const w = mount(GHttpRawView, { global, props: { content: 'GET / HTTP/1.1', editable: true }, attachTo: document.body })
    await w.get('[data-testid="g-http-view-filler"]').trigger('click')
    expect(document.activeElement).toBe(w.get('[data-testid="g-http-editor"]').element)
    w.unmount()
  })
})
