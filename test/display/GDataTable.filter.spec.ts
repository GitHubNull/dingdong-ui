// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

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

function mountMenuTable(columnProps: Record<string, unknown> = {}, props: Record<string, unknown> = {}) {
  return mount(GDataTable, {
    props: { value: products, dataKey: 'id', filterDisplay: 'menu', ...props },
    slots: {
      default: () => [
        h(GColumn, { field: 'name', header: 'Name', sortable: true, ...columnProps }),
        h(GColumn, { field: 'price', header: 'Price', dataType: 'numeric' })
      ]
    },
    global: { plugins: [i18n] }
  })
}

describe('GDataTable 菜单筛选', () => {
  it('filterDisplay=menu 渲染筛选按钮，showFilterMenu=false 不渲染', () => {
    const wrapper = mountMenuTable()
    expect(wrapper.findAll('.g-datatable__filter-menu-button')).toHaveLength(2)
    expect(wrapper.find('.g-datatable__filter-row').exists()).toBe(false)

    const hidden = mount(GDataTable, {
      props: { value: products, dataKey: 'id', filterDisplay: 'menu' },
      slots: {
        default: () => [
          h(GColumn, { field: 'name', header: 'Name', showFilterMenu: false }),
          h(GColumn, { field: 'price', header: 'Price' })
        ]
      },
      global: { plugins: [i18n] }
    })
    expect(hidden.findAll('.g-datatable__filter-menu-button')).toHaveLength(1)
  })

  it('打开菜单：默认单约束 + 操作符 + match mode 下拉', async () => {
    const wrapper = mountMenuTable()
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    const menu = wrapper.find('.g-datatable__filter-menu')
    expect(menu.exists()).toBe(true)
    expect(menu.findAll('.g-datatable__filter-menu-rule')).toHaveLength(1)
    expect(menu.find('.g-datatable__filter-select').exists()).toBe(true)
    // 文本列默认 contains
    const modeSelect = menu.findAll('.g-datatable__filter-select')[1]
    expect((modeSelect.element as HTMLSelectElement).value).toBe('contains')
    // 数字列 input type=number
    await wrapper.findAll('.g-datatable__filter-menu-button')[1].trigger('click')
    const menus = wrapper.findAll('.g-datatable__filter-menu')
    expect(menus[1].find('input.g-datatable__filter-input').attributes('type')).toBe('number')
  })

  it('Esc 关闭筛选菜单', async () => {
    const wrapper = mountMenuTable()
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    expect(wrapper.find('.g-datatable__filter-menu').exists()).toBe(true)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.g-datatable__filter-menu').exists()).toBe(false)
  })

  it('输入值并 Apply：写入 FilterMeta 并过滤行', async () => {
    const wrapper = mountMenuTable()
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    await wrapper.find('.g-datatable__filter-menu input.g-datatable__filter-input').setValue('bam')
    await wrapper.find('.g-datatable__filter-apply').trigger('click')
    expect(wrapper.emitted('update:filters')?.[0]).toEqual([
      { name: { operator: 'and', constraints: [{ value: 'bam', matchMode: 'contains' }] } }
    ])
    expect(wrapper.find('.g-datatable__filter-menu').exists()).toBe(false)
    const rows = wrapper.findAll('.g-datatable__row')
    expect(rows).toHaveLength(1)
    expect(rows[0].text()).toContain('Bamboo')
    // 按钮高亮
    expect(wrapper.findAll('.g-datatable__filter-menu-button')[0].classes()).toContain(
      'g-datatable__filter-menu-button--active'
    )
  })

  it('add rule 到 maxConstraints 后隐藏；operator=or 任一匹配', async () => {
    const wrapper = mountMenuTable()
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    const menu = wrapper.find('.g-datatable__filter-menu')
    await menu.find('.g-datatable__filter-add').trigger('click')
    expect(menu.findAll('.g-datatable__filter-menu-rule')).toHaveLength(2)
    expect(menu.find('.g-datatable__filter-add').exists()).toBe(false)

    await menu.find('.g-datatable__filter-select').setValue('or')
    const inputs = menu.findAll('input.g-datatable__filter-input')
    await inputs[0].setValue('bam')
    await inputs[1].setValue('shir')
    await menu.find('.g-datatable__filter-apply').trigger('click')
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(2)
    const filters = wrapper.emitted('update:filters')?.[0]?.[0] as any
    expect(filters.name.operator).toBe('or')
    expect(filters.name.constraints).toHaveLength(2)
  })

  it('remove rule 删除约束', async () => {
    const wrapper = mountMenuTable()
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    const menu = wrapper.find('.g-datatable__filter-menu')
    await menu.find('.g-datatable__filter-add').trigger('click')
    expect(menu.findAll('.g-datatable__filter-menu-rule')).toHaveLength(2)
    await menu.findAll('.g-datatable__filter-remove')[0].trigger('click')
    expect(menu.findAll('.g-datatable__filter-menu-rule')).toHaveLength(1)
  })

  it('Clear 清除该列筛选并恢复行', async () => {
    const wrapper = mountMenuTable()
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    await wrapper.find('.g-datatable__filter-menu input.g-datatable__filter-input').setValue('bam')
    await wrapper.find('.g-datatable__filter-apply').trigger('click')
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(1)

    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    await wrapper.find('.g-datatable__filter-clear').trigger('click')
    const updates = wrapper.emitted('update:filters')!
    expect(updates[updates.length - 1]).toEqual([{}])
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(4)
  })

  it('showApplyButton=false 时输入即生效', async () => {
    const wrapper = mountMenuTable({ showApplyButton: false })
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    expect(wrapper.find('.g-datatable__filter-apply').exists()).toBe(false)
    await wrapper.find('.g-datatable__filter-menu input.g-datatable__filter-input').setValue('wat')
    expect(wrapper.emitted('update:filters')?.[0]).toEqual([
      { name: { operator: 'and', constraints: [{ value: 'wat', matchMode: 'contains' }] } }
    ])
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(1)
  })

  it('自定义 filterMatchModeOptions 与 maxConstraints=3', async () => {
    const wrapper = mountMenuTable({
      filterMatchModeOptions: [
        { label: 'EQ', value: 'equals' },
        { label: 'NE', value: 'notEquals' }
      ],
      maxConstraints: 3
    })
    await wrapper.findAll('.g-datatable__filter-menu-button')[0].trigger('click')
    const menu = wrapper.find('.g-datatable__filter-menu')
    const modeSelect = menu.findAll('.g-datatable__filter-select')[1]
    expect(modeSelect.findAll('option').map(o => o.text())).toEqual(['EQ', 'NE'])
    await menu.find('.g-datatable__filter-add').trigger('click')
    await menu.find('.g-datatable__filter-add').trigger('click')
    expect(menu.findAll('.g-datatable__filter-menu-rule')).toHaveLength(3)
    expect(menu.find('.g-datatable__filter-add').exists()).toBe(false)
  })
})
