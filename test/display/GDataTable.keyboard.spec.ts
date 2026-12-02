// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'

import GColumn from '@/components/ui/display/GColumn.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const products = [
  { id: 1, name: 'Bamboo', price: 65 },
  { id: 2, name: 'Watch', price: 12 },
  { id: 3, name: 'Shirt', price: 30 },
  { id: 4, name: 'Pants', price: 44 }
]

function mountTable(props: Record<string, unknown> = {}, columns?: () => any[], slots: Record<string, any> = {}) {
  return mount(GDataTable, {
    props: { value: products, dataKey: 'id', ...props },
    slots: {
      default: columns ?? (() => [
        h(GColumn, { field: 'name', header: 'Name' }),
        h(GColumn, { field: 'price', header: 'Price' })
      ]),
      ...slots
    },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

async function settle(): Promise<void> {
  await nextTick()
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('GDataTable 键盘导航', () => {
  it('roving tabindex：只有首个数据行可 Tab 聚焦', () => {
    const wrapper = mountTable()
    const rows = wrapper.findAll('.g-datatable__row')
    expect(rows.map(row => row.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    expect(rows[0].attributes('aria-selected')).toBeUndefined()
  })

  it('ArrowDown/ArrowUp 移动焦点并同步 tabindex', async () => {
    const wrapper = mountTable()
    const rows = wrapper.findAll('.g-datatable__row')
    await rows[0].trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(wrapper.findAll('.g-datatable__row')[1].attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(wrapper.findAll('.g-datatable__row')[1].element)

    await wrapper.findAll('.g-datatable__row')[1].trigger('keydown', { key: 'ArrowUp' })
    await settle()
    expect(wrapper.findAll('.g-datatable__row')[0].attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(wrapper.findAll('.g-datatable__row')[0].element)
  })

  it('End/Home 跳到首末行', async () => {
    const wrapper = mountTable()
    await wrapper.findAll('.g-datatable__row')[0].trigger('keydown', { key: 'End' })
    await settle()
    expect(wrapper.findAll('.g-datatable__row')[3].attributes('tabindex')).toBe('0')
    expect(document.activeElement).toBe(wrapper.findAll('.g-datatable__row')[3].element)

    await wrapper.findAll('.g-datatable__row')[3].trigger('keydown', { key: 'Home' })
    await settle()
    expect(wrapper.findAll('.g-datatable__row')[0].attributes('tabindex')).toBe('0')
  })

  it('Space 在 multiple 模式切换行选择，并同步 aria-selected', async () => {
    const wrapper = mountTable({ selectionMode: 'multiple' })
    await wrapper.findAll('.g-datatable__row')[0].trigger('keydown', { key: ' ' })
    await settle()
    expect(wrapper.emitted('update:selection')?.[0]?.[0]).toEqual([products[0]])
    expect(wrapper.emitted('row-select')?.[0]?.[0]).toMatchObject({ data: products[0], index: 0 })
    expect(wrapper.findAll('.g-datatable__row')[0].attributes('aria-selected')).toBe('true')

    await wrapper.findAll('.g-datatable__row')[0].trigger('keydown', { key: ' ' })
    await settle()
    expect(wrapper.emitted('update:selection')?.[1]?.[0]).toEqual([])
    expect(wrapper.findAll('.g-datatable__row')[0].attributes('aria-selected')).toBe('false')
  })

  it('Shift+ArrowDown 区间选择只发一次 update:selection', async () => {
    const wrapper = mountTable({ selectionMode: 'multiple' })
    const rows = wrapper.findAll('.g-datatable__row')
    await rows[0].trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    await settle()
    expect(wrapper.emitted('update:selection')?.[0]?.[0]).toEqual([products[0], products[1]])
    expect(wrapper.emitted('selection-change')).toHaveLength(1)

    await wrapper.findAll('.g-datatable__row')[1].trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    await settle()
    expect(wrapper.emitted('update:selection')?.[1]?.[0]).toEqual([products[0], products[1], products[2]])
    expect(wrapper.emitted('selection-change')).toHaveLength(2)
  })

  it('single 模式下 Shift 区间不生效', async () => {
    const wrapper = mountTable({ selectionMode: 'single' })
    await wrapper.findAll('.g-datatable__row')[0].trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    await settle()
    expect(wrapper.emitted('update:selection')).toBeUndefined()
  })

  it('keyboardNavigation=false 时不输出 tabindex', () => {
    const wrapper = mountTable({ keyboardNavigation: false })
    const rows = wrapper.findAll('.g-datatable__row')
    expect(rows.every(row => row.attributes('tabindex') === undefined)).toBe(true)
  })

  it('虚拟滚动下自动禁用键盘导航', () => {
    const wrapper = mountTable({ virtualScrollerOptions: { itemSize: 40 }, scrollable: true, scrollHeight: '200px' })
    const rows = wrapper.findAll('.g-datatable__row')
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every(row => row.attributes('tabindex') === undefined)).toBe(true)
  })

  it('冻结行不参与键盘焦点', () => {
    const wrapper = mountTable({ frozenValue: [products[0]] })
    const rows = wrapper.findAll('.g-datatable__row')
    const frozenRow = rows[0]
    expect(frozenRow.attributes('tabindex')).toBeUndefined()
    expect(wrapper.findAll('.g-datatable__row')[1].attributes('tabindex')).toBe('0')
  })
})
