// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GTimeline from '@/components/ui/display/GTimeline.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const events = [
  { label: '创建', time: '2024-01-01' },
  { label: '审核', time: '2024-02-01' },
  { label: '发布', time: '2024-03-01' }
]

function mountTimeline(props: Record<string, unknown> = {}) {
  return mount(GTimeline, {
    props: { value: events, ...props },
    slots: {
      content: `<template #content="{ item }"><span class="content">{{ item.label }}</span></template>`,
      opposite: `<template #opposite="{ item }"><span class="opposite">{{ item.time }}</span></template>`
    },
    global: { plugins: [i18n] }
  })
}

describe('GTimeline', () => {
  it('默认 vertical + align left', () => {
    const wrapper = mountTimeline()
    expect(wrapper.classes()).toContain('g-timeline--vertical')
    expect(wrapper.classes()).toContain('g-timeline--align-left')
    const items = wrapper.findAll('.g-timeline__item')
    expect(items).toHaveLength(3)
    expect(items[0].classes()).toContain('g-timeline__item--left')
    expect(items[0].classes()).toContain('g-timeline__item--first')
    expect(items[2].classes()).toContain('g-timeline__item--last')
  })

  it('alternate 逐项交替', () => {
    const wrapper = mountTimeline({ align: 'alternate' })
    const items = wrapper.findAll('.g-timeline__item')
    expect(items[0].classes()).toContain('g-timeline__item--left')
    expect(items[1].classes()).toContain('g-timeline__item--right')
    expect(items[2].classes()).toContain('g-timeline__item--left')
  })

  it('horizontal 布局下 left/right 归一为 bottom，alternate 交替 top/bottom', () => {
    const wrapper = mountTimeline({ layout: 'horizontal', align: 'left' })
    expect(wrapper.findAll('.g-timeline__item')[0].classes()).toContain('g-timeline__item--bottom')

    const alternate = mountTimeline({ layout: 'horizontal', align: 'alternate' })
    const items = alternate.findAll('.g-timeline__item')
    expect(items[0].classes()).toContain('g-timeline__item--top')
    expect(items[1].classes()).toContain('g-timeline__item--bottom')
  })

  it('渲染 content / opposite / marker 插槽', () => {
    const wrapper = mount(GTimeline, {
      props: { value: events },
      slots: {
        content: `<template #content="{ item, index }"><b class="c">{{ index }}-{{ item.label }}</b></template>`,
        marker: `<template #marker="{ index }"><i class="m">{{ index }}</i></template>`
      },
      global: { plugins: [i18n] }
    })
    expect(wrapper.findAll('.c')).toHaveLength(3)
    expect(wrapper.find('.c').text()).toBe('0-创建')
    expect(wrapper.findAll('.m')).toHaveLength(3)
  })

  it('无插槽时按 label 兜底渲染', () => {
    const wrapper = mount(GTimeline, {
      props: { value: [{ label: '只有标签' }] },
      global: { plugins: [i18n] }
    })
    expect(wrapper.text()).toContain('只有标签')
  })

  it('dataKey 参与 key 生成（渲染不报错且数量正确）', () => {
    const wrapper = mountTimeline({ dataKey: 'label' })
    expect(wrapper.findAll('.g-timeline__item')).toHaveLength(3)
  })
})
