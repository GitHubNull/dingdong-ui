// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GVirtualScroller from '@/components/ui/display/GVirtualScroller.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const items = Array.from({ length: 1000 }, (_, i) => `Item #${i}`)

function mountScroller(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  return mount(GVirtualScroller, {
    props: { items, itemSize: 50, scrollHeight: '200px', ...props },
    slots: {
      item: `<template #item="{ item, options }"><div class="row" :data-index="options.index">{{ item }}</div></template>`,
      ...slots
    },
    global: { plugins: [i18n] }
  })
}

function setViewport(wrapper: any, height: number, scrollTop = 0) {
  const el = wrapper.element as HTMLElement
  Object.defineProperty(el, 'clientHeight', { value: height, configurable: true })
  Object.defineProperty(el, 'scrollTop', { value: scrollTop, configurable: true, writable: true })
}

describe('GVirtualScroller', () => {
  it('仅渲染可视窗口内的条目', async () => {
    const wrapper = mountScroller()
    setViewport(wrapper, 200)
    wrapper.vm.$forceUpdate()
    await wrapper.trigger('scroll')
    const rows = wrapper.findAll('.row')
    // 视口 200 / itemSize 50 = 4 条可见 + 容差 2 条（底部）
    expect(rows.length).toBeLessThanOrEqual(7)
    expect(rows.length).toBeGreaterThanOrEqual(5)
    expect(rows[0].attributes('data-index')).toBe('0')
  })

  it('滚动后窗口移动且 padding 撑开总高', async () => {
    const wrapper = mountScroller()
    setViewport(wrapper, 200)
    await wrapper.trigger('scroll')
    const el = wrapper.element as HTMLElement
    Object.defineProperty(el, 'scrollTop', { value: 2500, configurable: true, writable: true })
    await wrapper.trigger('scroll')
    const rows = wrapper.findAll('.row')
    const firstIndex = Number(rows[0].attributes('data-index'))
    expect(firstIndex).toBeGreaterThan(0)
    expect(firstIndex).toBeLessThanOrEqual(50)
    const content = wrapper.find('.g-virtual-scroller__content')
    expect(content.attributes('style')).toContain(`padding-top: ${firstIndex * 50}px`)
  })

  it('disabled 时渲染全部条目且无 spacer', async () => {
    const wrapper = mountScroller({ disabled: true, items: items.slice(0, 20) })
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.row')).toHaveLength(20)
    const content = wrapper.find('.g-virtual-scroller__content')
    expect(content.attributes('style') ?? '').not.toContain('padding-top')
  })

  it('lazy 模式挂载与滚动时发出 lazy-load', async () => {
    const wrapper = mountScroller({ lazy: true })
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('lazy-load')).toBeTruthy()
    const first = wrapper.emitted('lazy-load')![0][0] as any
    expect(first.first).toBe(0)
    setViewport(wrapper, 200)
    const el = wrapper.element as HTMLElement
    Object.defineProperty(el, 'scrollTop', { value: 5000, configurable: true, writable: true })
    await wrapper.trigger('scroll')
    const events = wrapper.emitted('lazy-load')!
    const last = events[events.length - 1][0] as any
    expect(last.first).toBeGreaterThan(0)
  })

  it('showLoader + loading 无 loader 插槽时渲染遮罩', async () => {
    const wrapper = mountScroller({ showLoader: true, loading: true })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.g-virtual-scroller__loader').exists()).toBe(true)
  })

  it('showLoader + loading 有 loader 插槽时按条目渲染骨架', async () => {
    const wrapper = mountScroller(
      { showLoader: true, loading: true },
      { loader: `<template #loader="{ options }"><div class="skeleton" :data-index="options.index" /></template>` }
    )
    setViewport(wrapper, 200)
    await wrapper.trigger('scroll')
    expect(wrapper.findAll('.skeleton').length).toBeGreaterThan(0)
    expect(wrapper.find('.g-virtual-scroller__loader').exists()).toBe(false)
  })

  it('horizontal 方向按宽度虚拟并横向 padding', async () => {
    const wrapper = mountScroller({ orientation: 'horizontal', scrollWidth: '200px', scrollHeight: undefined })
    const el = wrapper.element as HTMLElement
    Object.defineProperty(el, 'clientWidth', { value: 200, configurable: true })
    Object.defineProperty(el, 'scrollLeft', { value: 500, configurable: true, writable: true })
    await wrapper.trigger('scroll')
    const content = wrapper.find('.g-virtual-scroller__content')
    expect(content.attributes('style')).toContain('display: flex')
    const rows = wrapper.findAll('.row')
    expect(Number(rows[0].attributes('data-index'))).toBeGreaterThan(0)
  })

  it('both 方向按二维数组渲染行', async () => {
    const grid = Array.from({ length: 100 }, (_, r) => Array.from({ length: 5 }, (_c, c) => `R${r}C${c}`))
    const wrapper = mount(GVirtualScroller, {
      props: { items: grid, itemSize: [50, 100], orientation: 'both', scrollHeight: '200px' },
      slots: { item: `<template #item="{ item }"><span class="cell">{{ item }}</span></template>` },
      global: { plugins: [i18n] }
    })
    setViewport(wrapper, 200)
    await wrapper.trigger('scroll')
    expect(wrapper.findAll('.g-virtual-scroller__row').length).toBeGreaterThan(0)
    expect(wrapper.find('.cell').text()).toBe('R0C0')
  })

  it('delay 延迟应用滚动区间', async () => {
    vi.useFakeTimers()
    const wrapper = mountScroller({ delay: 150 })
    setViewport(wrapper, 200)
    await wrapper.trigger('scroll')
    const el = wrapper.element as HTMLElement
    Object.defineProperty(el, 'scrollTop', { value: 2500, configurable: true, writable: true })
    await wrapper.trigger('scroll')
    expect(wrapper.findAll('.row')[0].attributes('data-index')).toBe('0')
    vi.advanceTimersByTime(200)
    await wrapper.vm.$nextTick()
    expect(Number(wrapper.findAll('.row')[0].attributes('data-index'))).toBeGreaterThan(0)
    vi.useRealTimers()
  })
})

describe('GVirtualScroller W6 补齐：class/style 透传根节点', () => {
  it('class 与 style props 合并到根元素', () => {
    const wrapper = mount(GVirtualScroller, {
      props: {
        items: [1, 2, 3],
        itemSize: 40,
        scrollHeight: '200px',
        class: 'zz-custom',
        style: { border: '1px solid red' }
      },
      global: { plugins: [i18n] }
    })
    const root = wrapper.find('.g-virtual-scroller')
    expect(root.classes()).toContain('zz-custom')
    expect(root.attributes('style')).toContain('border: 1px solid red')
    expect(root.attributes('style')).toContain('height: 200px')
  })
})
