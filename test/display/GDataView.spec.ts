// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import GDataView from '@/components/ui/display/GDataView.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const items = [
  { id: 1, name: 'Bamboo', price: 65 },
  { id: 2, name: 'Watch', price: 12 },
  { id: 3, name: 'Shirt', price: 30 },
  { id: 4, name: 'Pants', price: 44 },
  { id: 5, name: 'Hat', price: 20 }
]

function mountView(props: Record<string, unknown> = {}, slots: Record<string, any> = {}) {
  return mount(GDataView, {
    props: { value: items, dataKey: 'id', ...props },
    slots: {
      list: ({ items: listItems }: any) => listItems.map((item: any) => h('div', { class: 'row-item' }, item.name)),
      ...slots
    },
    global: { plugins: [i18n] }
  })
}

describe('GDataView', () => {
  it('clamps first and slot indices with the page slice after data shrink', async () => {
    const wrapper = mountView({ paginator: true, rows: 2, first: 4 }, {
      list: ({ items, first, last }: any) => h('div', { class: 'range' }, `${first}:${last}:${items.map((item: any) => item.name).join(',')}`)
    })
    await wrapper.setProps({ value: items.slice(0, 3) })
    expect(wrapper.find('.range').text()).toBe('2:2:Shirt')
    await wrapper.setProps({ value: [] })
    expect(wrapper.find('.range').text()).toBe('0:-1:')
  })
  it('list 布局渲染列表插槽并传 items/first/last', () => {
    const wrapper = mountView()
    expect(wrapper.find('.g-dataview').classes()).toContain('g-dataview--list')
    expect(wrapper.findAll('.row-item')).toHaveLength(5)
    expect(wrapper.findAll('.row-item')[0].text()).toBe('Bamboo')
  })

  it('grid 布局使用 grid 插槽与网格类', () => {
    const wrapper = mountView(
      { layout: 'grid' },
      { grid: ({ items: gridItems }: any) => gridItems.map((item: any) => h('div', { class: 'grid-item' }, item.name)) }
    )
    expect(wrapper.find('.g-dataview').classes()).toContain('g-dataview--grid')
    expect(wrapper.find('.g-dataview__items').classes()).toContain('g-dataview__items--grid')
    expect(wrapper.findAll('.grid-item')).toHaveLength(5)
  })

  it('排序：sortField/sortOrder 生效', () => {
    const wrapper = mountView({ sortField: 'price', sortOrder: 1 })
    expect(wrapper.findAll('.row-item').map(node => node.text())).toEqual(['Watch', 'Hat', 'Shirt', 'Pants', 'Bamboo'])
  })

  it('分页切片并渲染分页器，翻页发事件', async () => {
    const wrapper = mountView({ paginator: true, rows: 2, first: 0 })
    expect(wrapper.findAll('.row-item')).toHaveLength(2)
    expect(wrapper.find('.g-paginator').exists()).toBe(true)
    // 翻到第 2 页
    const pageLinks = wrapper.findAll('.g-paginator__button--page')
    await pageLinks[1].trigger('click')
    expect(wrapper.emitted('update:first')?.[0]).toEqual([2])
    expect(wrapper.emitted('page')).toBeTruthy()
  })

  it('paginatorPosition=both 渲染上下两个分页器', () => {
    const wrapper = mountView({ paginator: true, rows: 2, paginatorPosition: 'both' })
    expect(wrapper.findAll('.g-paginator')).toHaveLength(2)
  })

  it('lazy 模式直接使用 value 与 totalRecords', () => {
    const wrapper = mountView({ lazy: true, value: items.slice(0, 2), totalRecords: 50, paginator: true, rows: 2 })
    expect(wrapper.findAll('.row-item')).toHaveLength(2)
  })

  it('空数据显示空态插槽', () => {
    const wrapper = mountView({ value: [] })
    expect(wrapper.find('.g-dataview__empty').exists()).toBe(true)
    const custom = mountView({ value: [] }, { empty: () => h('em', 'nothing') })
    expect(custom.find('em').text()).toBe('nothing')
  })

  it('header/footer 插槽', () => {
    const wrapper = mountView({}, { header: () => h('b', 'H'), footer: () => h('b', 'F') })
    expect(wrapper.find('.g-dataview__header').text()).toBe('H')
    expect(wrapper.find('.g-dataview__footer').text()).toBe('F')
  })
})
