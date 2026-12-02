// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'

import GColumn from '@/components/ui/display/GColumn.vue'
import GColumnGroup from '@/components/ui/display/GColumnGroup.vue'
import GRow from '@/components/ui/display/GRow.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const products = [
  { id: 1, name: 'Bamboo', price: 65, category: 'Accessories' },
  { id: 2, name: 'Watch', price: 12, category: 'Accessories' },
  { id: 3, name: 'Shirt', price: 30, category: 'Clothing' },
  { id: 4, name: 'Pants', price: 44, category: 'Clothing' }
]

function mountTable(props: Record<string, unknown> = {}, columns?: () => any[], slots: Record<string, any> = {}) {
  return mount(GDataTable, {
    props: { value: products, dataKey: 'id', ...props },
    slots: {
      default: columns ?? (() => [
        h(GColumn, { field: 'name', header: 'Name', sortable: true }),
        h(GColumn, { field: 'price', header: 'Price', sortable: true })
      ]),
      ...slots
    },
    global: { plugins: [i18n] }
  })
}

describe('GDataTable 核心', () => {
  it('渲染表头与数据行', () => {
    const wrapper = mountTable()
    const headers = wrapper.findAll('.g-datatable__header-cell')
    expect(headers).toHaveLength(2)
    expect(headers[0].text()).toContain('Name')
    const rows = wrapper.findAll('.g-datatable__row')
    expect(rows).toHaveLength(4)
    expect(rows[0].findAll('.g-datatable__cell')[0].text()).toBe('Bamboo')
  })

  it('body 插槽拿到 data/field/index', () => {
    const wrapper = mountTable({}, () => [
      h(GColumn, { field: 'name', header: 'Name' }, {
        body: ({ data, index }: any) => h('em', `${index}:${data.name}`)
      })
    ])
    expect(wrapper.findAll('em').map(n => n.text())).toEqual(['0:Bamboo', '1:Watch', '2:Shirt', '3:Pants'])
  })

  it('点击表头排序：asc → desc → 保持（不可清除）', async () => {
    const wrapper = mountTable()
    const nameHeader = wrapper.findAll('.g-datatable__header-cell')[0]
    await nameHeader.trigger('click')
    expect(wrapper.emitted('update:sortField')?.[0]).toEqual(['name'])
    expect(wrapper.emitted('update:sortOrder')?.[0]).toEqual([1])
    await wrapper.setProps({ sortField: 'name', sortOrder: 1 })
    expect(wrapper.findAll('.g-datatable__row')[0].text()).toContain('Bamboo')

    await nameHeader.trigger('click')
    expect(wrapper.emitted('update:sortOrder')?.[1]).toEqual([-1])
    await wrapper.setProps({ sortOrder: -1 })
    expect(wrapper.findAll('.g-datatable__row')[0].text()).toContain('Watch')
    expect(nameHeader.attributes('aria-sort')).toBe('descending')
  })

  it('removableSort 第三次点击清除排序', async () => {
    const wrapper = mountTable({ removableSort: true, sortField: 'name', sortOrder: -1 })
    await wrapper.findAll('.g-datatable__header-cell')[0].trigger('click')
    expect(wrapper.emitted('update:sortField')?.[0]).toEqual([null])
  })

  it('多列排序维护 multiSortMeta', async () => {
    const wrapper = mountTable({ sortMode: 'multiple' })
    const headers = wrapper.findAll('.g-datatable__header-cell')
    await headers[0].trigger('click')
    await headers[1].trigger('click')
    const meta = wrapper.emitted('update:multiSortMeta')?.[1]?.[0] as any[]
    expect(meta).toEqual([
      { field: 'name', order: 1 },
      { field: 'price', order: 1 }
    ])
  })

  it('多列排序渲染优先级徽标（对齐 PrimeVue Badge）', async () => {
    const wrapper = mountTable({ sortMode: 'multiple' })
    const headers = wrapper.findAll('.g-datatable__header-cell')
    await headers[0].trigger('click')
    await headers[1].trigger('click')
    await nextTick()
    const badges = wrapper.findAll('.g-datatable__sort-badge')
    expect(badges.map(badge => badge.text())).toEqual(['1', '2'])
    expect(badges[0].attributes('aria-label')).toBe('排序优先级 1')
  })

  it('行选择 single：点击行发出 row-select 与 update:selection', async () => {
    const wrapper = mountTable({ selectionMode: 'single', selection: null })
    await wrapper.findAll('.g-datatable__row')[1].trigger('click')
    expect(wrapper.emitted('row-select')?.[0]?.[0]).toMatchObject({ data: products[1], index: 1, type: 'row' })
    expect(wrapper.emitted('update:selection')?.[0]).toEqual([products[1]])
  })

  it('checkbox 列多选与表头全选', async () => {
    const wrapper = mountTable(
      { selectionMode: 'multiple', selection: [] },
      () => [
        h(GColumn, { selectionMode: 'multiple' }),
        h(GColumn, { field: 'name', header: 'Name' })
      ]
    )
    const rowChecks = wrapper.findAll('.g-datatable__row .g-datatable__checkbox')
    expect(rowChecks).toHaveLength(4)
    await rowChecks[0].trigger('change')
    expect(wrapper.emitted('update:selection')?.[0]).toEqual([[products[0]]])

    const headCheck = wrapper.find('.g-datatable__header-cell .g-datatable__checkbox')
    await headCheck.setValue(true)
    expect(wrapper.emitted('update:selection')?.[1]).toEqual([products])
    expect(wrapper.emitted('select-all-change')?.[0]?.[0]).toMatchObject({ checked: true })
  })

  it('分页：paginator 渲染并按 rows 切片', async () => {
    const wrapper = mountTable({ paginator: true, rows: 2, first: 0 })
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(2)
    expect(wrapper.findComponent({ name: 'GPaginator' }).exists()).toBe(true)
    // 翻到第二页
    await wrapper.find('.g-paginator__button--next').trigger('click')
    expect(wrapper.emitted('update:first')?.[0]).toEqual([2])
    await wrapper.setProps({ first: 2 })
    const rows = wrapper.findAll('.g-datatable__row')
    expect(rows).toHaveLength(2)
    expect(rows[0].text()).toContain('Shirt')
  })

  it('行展开：expander 列切换并发事件', async () => {
    const wrapper = mountTable(
      { expandedRows: {} },
      () => [
        h(GColumn, { expander: true }),
        h(GColumn, { field: 'name', header: 'Name' })
      ],
      { expansion: ({ data }: any) => h('div', { class: 'expansion-content' }, `Detail of ${data.name}`) }
    )
    await wrapper.find('.g-datatable__row-toggler').trigger('click')
    expect(wrapper.emitted('row-expand')?.[0]?.[0]).toMatchObject({ data: products[0] })
    expect(wrapper.emitted('update:expandedRows')?.[0]).toEqual([{ 1: true }])

    await wrapper.setProps({ expandedRows: { 1: true } })
    expect(wrapper.find('.g-datatable__expansion-row').text()).toContain('Detail of Bamboo')
  })

  it('行分组 subheader：组头渲染并可折叠', async () => {
    const sorted = [...products].sort((a, b) => a.category.localeCompare(b.category))
    const wrapper = mountTable({
      value: sorted,
      rowGroupMode: 'subheader',
      groupRowsBy: 'category',
      expandableRowGroups: true,
      expandedRowGroups: ['Accessories']
    })
    const groupRows = wrapper.findAll('.g-datatable__group-header-row')
    expect(groupRows).toHaveLength(2)
    expect(groupRows[0].text()).toContain('Accessories')
    // Clothing 组折叠：只显示 Accessories 两行
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(2)

    await groupRows[1].find('.g-datatable__group-toggler').trigger('click')
    expect(wrapper.emitted('rowgroup-expand')?.[0]?.[0]).toMatchObject({ data: 'Clothing' })
  })

  it('行分组 rowspan：组字段列合并', () => {
    const sorted = [...products].sort((a, b) => a.category.localeCompare(b.category))
    const wrapper = mountTable(
      { value: sorted, rowGroupMode: 'rowspan', groupRowsBy: 'category' },
      () => [
        h(GColumn, { field: 'category', header: 'Category' }),
        h(GColumn, { field: 'name', header: 'Name' })
      ]
    )
    const firstRowCells = wrapper.findAll('.g-datatable__row')[0].findAll('.g-datatable__cell')
    expect(firstRowCells[0].attributes('rowspan')).toBe('2')
    // 第二行只有 name 列
    expect(wrapper.findAll('.g-datatable__row')[1].findAll('.g-datatable__cell')).toHaveLength(1)
  })

  it('ColumnGroup 多级表头与表尾', () => {
    const wrapper = mountTable({}, () => [
      h(GColumnGroup, { type: 'header' }, {
        default: () => [
          h(GRow, null, { default: () => [h(GColumn, { header: 'Product', rowspan: 2 }), h(GColumn, { header: 'Rates', colspan: 2 })] }),
          h(GRow, null, { default: () => [h(GColumn, { header: 'Last' }), h(GColumn, { header: 'This' })] })
        ]
      }),
      h(GColumn, { field: 'name' }),
      h(GColumn, { field: 'price' }),
      h(GColumn, { field: 'price' }),
      h(GColumnGroup, { type: 'footer' }, {
        default: () => [h(GRow, null, { default: () => [h(GColumn, { footer: 'Total', colspan: 3 })] })]
      })
    ])
    const headerRows = wrapper.findAll('.g-datatable__header-row')
    expect(headerRows).toHaveLength(2)
    expect(headerRows[0].findAll('th')[0].attributes('rowspan')).toBe('2')
    expect(headerRows[0].findAll('th')[1].attributes('colspan')).toBe('2')
    expect(wrapper.find('.g-datatable__footer-cell').attributes('colspan')).toBe('3')
  })

  it('行式筛选输入过滤数据', async () => {
    const wrapper = mountTable({ filters: {}, filterDisplay: 'row' })
    const input = wrapper.find('.g-datatable__filter-input')
    await input.setValue('shirt')
    const filters = wrapper.emitted('update:filters')?.[0]?.[0] as any
    expect(filters.name).toEqual({ value: 'shirt', matchMode: 'contains' })
    await wrapper.setProps({ filters })
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(1)
    expect(wrapper.find('.g-datatable__row').text()).toContain('Shirt')
  })

  it('lazy 模式跳过本地过滤排序分页', () => {
    const wrapper = mountTable({
      lazy: true,
      paginator: true,
      rows: 2,
      totalRecords: 100,
      sortField: 'price',
      sortOrder: 1
    })
    // 原样渲染 4 行（服务端数据），分页器总数 100
    expect(wrapper.findAll('.g-datatable__row')).toHaveLength(4)
    expect(wrapper.find('.g-paginator__button--last').exists()).toBe(true)
  })

  it('空数据显示 emptyMessage / empty 插槽', () => {
    const wrapper = mountTable({ value: [], emptyMessage: '没有记录' })
    expect(wrapper.find('.g-datatable__empty-row').text()).toContain('没有记录')
  })

  it('loading 遮罩与尺寸/条纹/网格线类名', () => {
    const wrapper = mountTable({ loading: true, size: 'small', stripedRows: true, showGridlines: true })
    expect(wrapper.find('.g-datatable__loading-overlay').exists()).toBe(true)
    expect(wrapper.classes()).toContain('g-datatable--small')
    expect(wrapper.classes()).toContain('g-datatable--striped')
    expect(wrapper.classes()).toContain('g-datatable--gridlines')
  })

  it('row-click / row-dblclick 事件', async () => {
    const wrapper = mountTable()
    const row = wrapper.findAll('.g-datatable__row')[2]
    await row.trigger('click')
    await row.trigger('dblclick')
    expect(wrapper.emitted('row-click')?.[0]?.[0]).toMatchObject({ data: products[2], index: 2 })
    expect(wrapper.emitted('row-dblclick')?.[0]?.[0]).toMatchObject({ data: products[2] })
  })

  it('resizableColumns 默认 fit：渲染手柄、发 column-resize-end、不动表宽', async () => {
    const wrapper = mountTable({ resizableColumns: true })
    const handles = wrapper.findAll('.g-datatable__resize-handle')
    expect(handles).toHaveLength(2)
    await handles[0].trigger('mousedown', { clientX: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 30 }))
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 30 }))
    await nextTick()
    const event = wrapper.emitted('column-resize-end')?.[0]?.[0] as any
    expect(event.delta).toBe(30)
    expect(event.column.field).toBe('name')
    expect(wrapper.find('.g-datatable__table').attributes('style') ?? '').not.toContain('calc(')
  })

  it('columnResizeMode="expand"：表宽随拖拽增量伸缩', async () => {
    const wrapper = mountTable({ resizableColumns: true, columnResizeMode: 'expand' })
    const handle = wrapper.findAll('.g-datatable__resize-handle')[0]
    await handle.trigger('mousedown', { clientX: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 30 }))
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 30 }))
    await nextTick()
    expect(wrapper.find('.g-datatable__table').attributes('style') ?? '').toContain('calc(100% + 40px)')
  })

  it('冻结列不渲染拖拽手柄', () => {
    const wrapper = mountTable({ resizableColumns: true }, () => [
      h(GColumn, { field: 'name', header: 'Name', frozen: true }),
      h(GColumn, { field: 'price', header: 'Price' })
    ])
    expect(wrapper.findAll('.g-datatable__resize-handle')).toHaveLength(1)
  })
})
