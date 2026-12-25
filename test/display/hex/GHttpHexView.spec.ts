// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GHttpHexView from '@/components/ui/display/GHttpHexView.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const global = { plugins: [i18n] }

afterEach(() => {
  vi.restoreAllMocks()
})

function mountView(props: Record<string, unknown> = {}) {
  return mount(GHttpHexView, { global, props: { content: 'Hi', ...props } })
}

/** 模拟等宽字符布局：让列宽测量在 happy-dom 中也能得到非零矩形 */
function mockMonospaceLayout(charWidth = 8) {
  vi.spyOn(Range.prototype, 'getBoundingClientRect').mockImplementation(function (this: Range) {
    const start = this.startOffset
    const end = this.endOffset
    const left = start * charWidth
    const width = (end - start) * charWidth
    return {
      left,
      right: left + width,
      top: 0,
      bottom: 18,
      width,
      height: 18,
      x: left,
      y: 0,
      toJSON: () => ({})
    } as DOMRect
  })
}

describe('GHttpHexView 渲染', () => {
  it('渲染 offset / hex / ascii 三列与列头', () => {
    const w = mountView()
    expect(w.get('[data-testid="g-http-hex-view"]').classes()).toEqual(
      expect.arrayContaining(['g-http-view', 'g-http-hex-view'])
    )
    expect(w.find('.g-http-hex-view__header').exists()).toBe(true)
    expect(w.findAll('.g-http-hex-view__data-row')).toHaveLength(1)
    expect(w.get('.g-http-hex-view__data-row .g-http-hex-view__offset').text()).toBe('0000')
    expect(w.get('.g-http-hex-view__cell--hex .g-http-hex-view__cell-text').text()).toBe('48 69')
    expect(w.get('.g-http-hex-view__cell--ascii .g-http-hex-view__cell-text').text()).toBe('Hi')
    expect(w.find('.g-http-hex-view__minimap').exists()).toBe(true)
  })

  it('十六进制列头为两位十六进制（00–0F）以便与数据列对齐', async () => {
    mockMonospaceLayout(8)
    const w = mount(GHttpHexView, {
      global,
      attachTo: document.body,
      props: { content: '0123456789ABCDEF' }
    })
    await w.vm.$nextTick()
    await w.vm.$nextTick()
    const labels = w
      .findAll('.g-http-hex-view__hex-title .g-http-hex-view__column-label')
      .map(label => label.text())
    expect(labels).toEqual([
      '00', '01', '02', '03', '04', '05', '06', '07',
      '08', '09', '0A', '0B', '0C', '0D', '0E', '0F'
    ])
  })

  it('行号槽提供悬停复制当前行（地址 + hex + ascii）', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mountView({ content: 'Hi' })
    const button = w.get('[data-testid="hex-copy-line"]')
    expect(button.attributes('title')).toBe('复制本行')
    await button.trigger('click')
    expect(writeText).toHaveBeenCalledTimes(1)
    const copied = writeText.mock.calls[0][0] as string
    expect(copied).toContain('0000')
    expect(copied).toContain('48 69')
    expect(copied).toContain('Hi')
    await vi.waitFor(() => {
      expect(button.classes()).toContain('g-http-hex-view__copy--done')
    })
  })

  it('Uint8Array 内容直接按字节渲染', () => {
    const w = mountView({ content: new Uint8Array([0x00, 0x9f, 0xff]) })
    expect(w.get('.g-http-hex-view__cell--hex .g-http-hex-view__cell-text').text()).toBe('00 9F FF')
    expect(w.get('.g-http-hex-view__cell--ascii .g-http-hex-view__cell-text').text()).toBe('...')
  })

  it('bytes 属性优先于 content', () => {
    const w = mountView({ content: 'Hi', bytes: new Uint8Array([0x41, 0x42]) })
    expect(w.get('.g-http-hex-view__cell--hex .g-http-hex-view__cell-text').text()).toBe('41 42')
  })

  it('showLineNumbers=false 隐藏地址列并调整网格列宽', () => {
    const w = mountView({ showLineNumbers: false })
    expect(w.find('.g-http-hex-view__offset').exists()).toBe(false)
    expect(w.get('.g-http-hex-view__table').attributes('style')).toContain('--hex-columns: 49ch 16ch')
    const withLines = mountView({ showLineNumbers: true })
    expect(withLines.get('.g-http-hex-view__table').attributes('style')).toContain('--hex-columns: 4ch 49ch 16ch')
  })

  it('fontSettings 与 lineHeight 控制字号与行高', () => {
    const w = mountView({ fontSettings: { family: 'Test Mono', size: 14, lineHeight: 1.5 } })
    const style = w.get('[data-testid="g-http-hex-view"]').attributes('style')
    expect(style).toContain('font-size: 14px')
    expect(style).toContain('Test Mono')
    expect(style).toContain('--hex-row-height: 21px')
    const fixed = mountView({ lineHeight: 24 })
    expect(fixed.get('[data-testid="g-http-hex-view"]').attributes('style')).toContain('--hex-row-height: 24px')
  })

  it('超过 virtualThreshold 才启用虚拟窗口（大报文）', () => {
    const bytes = new Uint8Array(20 * 16).fill(0x41)
    const full = mountView({ content: bytes })
    expect(full.findAll('.g-http-hex-view__data-row')).toHaveLength(20)
    expect(full.find('.g-http-hex-view__spacer').exists()).toBe(false)

    const windowed = mountView({ content: bytes, virtualThreshold: 5 })
    expect(windowed.findAll('.g-http-hex-view__data-row')).toHaveLength(13)
    expect(windowed.find('.g-http-hex-view__spacer').exists()).toBe(true)
  })
})

describe('GHttpHexView 搜索', () => {
  it('hex 字节查询命中并高亮当前项，emit search-results', async () => {
    const w = mountView({ content: 'Hello', searchQuery: '48 65' })
    const emitted = w.emitted('search-results')
    expect(emitted?.[0]?.[0]).toEqual({ count: 1, currentIndex: 0 })
    await w.vm.$nextTick()
    expect(w.get('.g-http-hex-view__highlight--current').text()).toBe('48 65')
  })

  it('纯文本查询回退到 searchText 字面搜索', async () => {
    const w = mountView({ content: 'Hello', searchQuery: 'Hello' })
    expect(w.emitted('search-results')?.[0]?.[0]).toEqual({ count: 1, currentIndex: 0 })
    await w.vm.$nextTick()
    expect(w.get('.g-http-hex-view__cell--ascii .g-http-hex-view__highlight--current').text()).toBe('Hello')
  })

  it('match 变化后需等待 flush 才更新 search-results 与高亮', async () => {
    const w = mountView({ content: 'Hello' })
    await w.setProps({ searchQuery: '6C' })
    await w.vm.$nextTick()
    const emitted = w.emitted('search-results')!
    expect(emitted[emitted.length - 1][0]).toEqual({ count: 2, currentIndex: 0 })
    expect(w.findAll('.g-http-hex-view__highlight--current')).toHaveLength(1)
  })

  it('暴露 findNext / findPrevious 切换当前匹配', async () => {
    const w = mountView({ content: 'ABAB', searchQuery: '41 42' })
    await w.vm.$nextTick()
    let emitted = w.emitted('search-results')!
    expect(emitted[emitted.length - 1][0]).toEqual({ count: 2, currentIndex: 0 })

    ;(w.vm as unknown as { findNext: () => void }).findNext()
    await w.vm.$nextTick()
    emitted = w.emitted('search-results')!
    expect(emitted[emitted.length - 1][0]).toEqual({ count: 2, currentIndex: 1 })
    expect(w.findAll('.g-http-hex-view__highlight--current')).toHaveLength(1)
    expect(w.find('.g-http-hex-view__cell--hex .g-http-hex-view__highlight--current').exists()).toBe(true)

    ;(w.vm as unknown as { findPrevious: () => void }).findPrevious()
    await w.vm.$nextTick()
    emitted = w.emitted('search-results')!
    expect(emitted[emitted.length - 1][0]).toEqual({ count: 2, currentIndex: 0 })
  })
})

describe('GHttpHexView 交互', () => {
  it('暴露 scrollToLine 按行映射滚动位置', async () => {
    const w = mountView({ content: new Uint8Array(16 * 20).fill(0x41) })
    ;(w.vm as unknown as { scrollToLine: (line: number) => void }).scrollToLine(3)
    const scroll = w.get('.g-http-hex-view__scroll').element as HTMLElement
    expect(scroll.scrollTop).toBeGreaterThan(0)
  })

  it('editable：双击进入单字节编辑，Enter 提交并 emit update:bytes', async () => {
    mockMonospaceLayout()
    const w = mount(GHttpHexView, { global, attachTo: document.body, props: { content: 'Hi', editable: true } })
    await w.vm.$nextTick()
    const cell = w.get('.g-http-hex-view__cell--hex')
    expect(cell.attributes('title')).toBe('双击编辑字节')
    // 第 2 个字节：hex 字符起点 3 → left 24，宽 16
    await cell.trigger('dblclick', { clientX: 28 })
    await w.vm.$nextTick()
    const input = w.get('.g-http-hex-view__byte-input')
    expect((input.element as HTMLInputElement).value).toBe('69')
    expect(input.attributes('title')).toBe('输入两位十六进制，Enter 确认，Esc 取消')

    await input.setValue('4a')
    await w.vm.$nextTick()
    expect((input.element as HTMLInputElement).value).toBe('4A')

    await input.trigger('keydown', { key: 'Enter' })
    await w.vm.$nextTick()
    expect(w.find('.g-http-hex-view__byte-input').exists()).toBe(false)
    const updated = w.emitted('update:bytes')
    expect(updated).toBeTruthy()
    expect(Array.from(updated![0][0] as Uint8Array)).toEqual([0x48, 0x4a])
    w.unmount()
  })

  it('editable：Esc 取消编辑且不 emit', async () => {
    mockMonospaceLayout()
    const w = mount(GHttpHexView, { global, attachTo: document.body, props: { content: 'Hi', editable: true } })
    await w.vm.$nextTick()
    await w.get('.g-http-hex-view__cell--hex').trigger('dblclick', { clientX: 4 })
    await w.vm.$nextTick()
    const input = w.get('.g-http-hex-view__byte-input')
    await input.setValue('ff')
    await input.trigger('keydown', { key: 'Escape' })
    await w.vm.$nextTick()
    expect(w.find('.g-http-hex-view__byte-input').exists()).toBe(false)
    expect(w.emitted('update:bytes')).toBeFalsy()
    w.unmount()
  })

  it('editable=false 时双击不进入编辑', async () => {
    mockMonospaceLayout()
    const w = mountView({ content: 'Hi', editable: false })
    await w.vm.$nextTick()
    await w.get('.g-http-hex-view__cell--hex').trigger('dblclick', { clientX: 4 })
    await w.vm.$nextTick()
    expect(w.find('.g-http-hex-view__byte-input').exists()).toBe(false)
  })
})
