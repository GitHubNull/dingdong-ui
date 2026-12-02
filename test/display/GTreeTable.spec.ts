// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'

import GColumn from '@/components/ui/display/GColumn.vue'
import GTreeTable from '@/components/ui/display/GTreeTable.vue'
import { i18n } from '@/i18n'
import type { TreeNode } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function makeNodes(): TreeNode[] {
  return [
    {
      key: '0',
      name: 'Documents',
      size: '100kb',
      children: [
        { key: '0-0', name: 'Resume', size: '10kb' },
        { key: '0-1', name: 'Cover Letter', size: '5kb' }
      ]
    },
    {
      key: '1',
      name: 'Pictures',
      size: '200kb',
      children: [{ key: '1-0', name: 'Vacation', size: '150kb' }]
    },
    { key: '2', name: 'Archive', size: '1kb' }
  ]
}

function mountTable(props: Record<string, unknown> = {}, columns?: () => any[]) {
  return mount(GTreeTable, {
    props: { value: makeNodes(), dataKey: 'key', ...props },
    slots: {
      default: columns ?? (() => [
        h(GColumn, { field: 'name', header: 'Name', sortable: true }),
        h(GColumn, { field: 'size', header: 'Size' })
      ])
    },
    global: { plugins: [i18n] }
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const last = (arr?: any[]): any => arr?.[arr.length - 1]

describe('GTreeTable', () => {
  it('渲染根节点行与表头，子节点默认隐藏', () => {
    const wrapper = mountTable()
    const rows = wrapper.findAll('.g-treetable__row')
    expect(rows).toHaveLength(3)
    expect(rows[0].text()).toContain('Documents')
    expect(wrapper.findAll('.g-treetable__header-cell')[0].text()).toContain('Name')
  })

  it('展开节点显示子行并缩进，发 update:expandedKeys 与 node-expand', async () => {
    const wrapper = mountTable()
    const toggler = wrapper.findAll('.g-treetable__toggler')[0]
    expect(toggler.attributes('aria-expanded')).toBe('false')
    await toggler.trigger('click')
    expect(wrapper.emitted('update:expandedKeys')?.[0]).toEqual([{ '0': true }])
    expect(wrapper.emitted('node-expand')?.[0]?.[0]).toMatchObject({ key: '0' })

    await wrapper.setProps({ expandedKeys: { '0': true } })
    const rows = wrapper.findAll('.g-treetable__row')
    expect(rows).toHaveLength(5)
    expect(rows[1].text()).toContain('Resume')
    const content = rows[1].find('.g-treetable__cell-content')
    expect(content.attributes('style')).toContain('padding-left: 16px')
    // 再次折叠
    await wrapper.findAll('.g-treetable__toggler')[0].trigger('click')
    expect(wrapper.emitted('node-collapse')?.[0]?.[0]).toMatchObject({ key: '0' })
  })

  it('checkbox 级联选择：勾父带全部后代，父级 partial 向上刷新', async () => {
    const wrapper = mountTable({ selectionMode: 'checkbox', expandedKeys: { '0': true } })
    const checkboxes = wrapper.findAll('input[type="checkbox"]')
    // 根行 3 + 子行 2
    expect(checkboxes.length).toBe(5)
    await checkboxes[0].setValue(true)
    const keys = wrapper.emitted('update:selectionKeys')?.[0]?.[0] as Record<string, any>
    expect(Object.keys(keys).sort()).toEqual(['0', '0-0', '0-1'])
    expect(wrapper.emitted('node-select')?.[0]?.[0]).toMatchObject({ key: '0' })

    // 取消一个子节点 → 父 partial
    await wrapper.setProps({ selectionKeys: keys })
    const childBoxes = wrapper.findAll('input[type="checkbox"]')
    await childBoxes[1].setValue(false)
    const next = last(wrapper.emitted('update:selectionKeys'))?.[0] as Record<string, any>
    expect(next['0']).toEqual({ checked: false, partialChecked: true })
    expect(next['0-1']).toEqual({ checked: true, partialChecked: false })
    expect(next['0-0']).toBeUndefined()
  })

  it('single 点击行选择/取消', async () => {
    const wrapper = mountTable({ selectionMode: 'single' })
    const row = wrapper.findAll('.g-treetable__row')[2]
    await row.trigger('click')
    expect(wrapper.emitted('update:selectionKeys')?.[0]?.[0]).toEqual({
      '2': { checked: true, partialChecked: false }
    })
    expect(wrapper.emitted('node-select')?.[0]?.[0]).toMatchObject({ key: '2' })
    await wrapper.setProps({ selectionKeys: { '2': { checked: true } } })
    await wrapper.findAll('.g-treetable__row')[2].trigger('click')
    expect(last(wrapper.emitted('update:selectionKeys'))?.[0]).toEqual({})
    expect(wrapper.emitted('node-unselect')?.[0]?.[0]).toMatchObject({ key: '2' })
  })

  it('排序逐层生效（子层也排序）', async () => {
    const nodes: TreeNode[] = [
      {
        key: '0',
        name: 'B',
        children: [
          { key: '0-0', name: 'z' },
          { key: '0-1', name: 'a' }
        ]
      },
      { key: '1', name: 'A' }
    ]
    const wrapper = mountTable({ value: nodes, expandedKeys: { '0': true } })
    await wrapper.findAll('.g-treetable__header-cell')[0].trigger('click')
    expect(wrapper.emitted('update:sortField')?.[0]).toEqual(['name'])
    await wrapper.setProps({ sortField: 'name', sortOrder: 1 })
    const texts = wrapper.findAll('.g-treetable__row').map(row => row.find('.g-treetable__cell').text())
    expect(texts).toEqual(['A', 'B', 'a', 'z'])
  })

  it('多列排序渲染优先级徽标', async () => {
    const wrapper = mountTable({ sortMode: 'multiple' }, () => [
      h(GColumn, { field: 'name', header: 'Name', sortable: true }),
      h(GColumn, { field: 'size', header: 'Size', sortable: true })
    ])
    const headers = wrapper.findAll('.g-treetable__header-cell')
    await headers[0].trigger('click')
    await headers[1].trigger('click')
    await nextTick()
    const badges = wrapper.findAll('.g-treetable__sort-badge')
    expect(badges.map(badge => badge.text())).toEqual(['1', '2'])
  })

  it('筛选 lenient 保留子树，strict 只留命中链', async () => {
    const lenient = mountTable({ filters: { name: { value: 'Resume', matchMode: 'contains' } } })
    let texts = lenient.findAll('.g-treetable__row').map(row => row.text())
    expect(texts).toHaveLength(1)
    expect(texts[0]).toContain('Documents')

    const strict = mountTable({
      filterMode: 'strict',
      expandedKeys: { '0': true },
      filters: { name: { value: 'Resume', matchMode: 'contains' } }
    })
    texts = strict.findAll('.g-treetable__row').map(row => row.text())
    // strict：Documents 保留（有命中后代），但其未命中子节点 Cover Letter 被剔除
    expect(texts.some(text => text.includes('Cover Letter'))).toBe(false)
    expect(texts.some(text => text.includes('Resume'))).toBe(true)
  })

  it('筛选行输入触发 update:filters 与 filter 事件', async () => {
    const wrapper = mountTable()
    const input = wrapper.find('.g-treetable__filter-input')
    expect(input.exists()).toBe(true)
    await input.setValue('pic')
    const updates = wrapper.emitted('update:filters')
    expect(updates![updates!.length - 1]?.[0]).toEqual({ name: { value: 'pic', matchMode: 'contains' } })
    expect(wrapper.emitted('filter')).toBeTruthy()
    expect(wrapper.findAll('.g-treetable__row')).toHaveLength(1)
    expect(wrapper.find('.g-treetable__row').text()).toContain('Pictures')
  })

  it('分页作用于根节点', () => {
    const wrapper = mountTable({ paginator: true, rows: 2, first: 0, expandedKeys: { '0': true } })
    const rows = wrapper.findAll('.g-treetable__row')
    // 根 0（+2 子）与根 1
    expect(rows).toHaveLength(4)
    expect(wrapper.find('.g-paginator').exists()).toBe(true)
  })

  it('resizableColumns 渲染手柄并发 column-resize-end', async () => {
    const wrapper = mountTable({ resizableColumns: true })
    const handles = wrapper.findAll('.g-treetable__resize-handle')
    expect(handles).toHaveLength(2)
    await handles[0].trigger('mousedown', { clientX: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 30 }))
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 30 }))
    await nextTick()
    const event = wrapper.emitted('column-resize-end')?.[0]?.[0] as any
    expect(event.delta).toBe(30)
    expect(event.column.field).toBe('name')
  })

  it('body 插槽拿到 node/data/level/expanded', () => {
    const wrapper = mountTable({ expandedKeys: { '0': true } }, () => [
      h(GColumn, { field: 'name', header: 'Name' }, {
        body: ({ node, level, expanded }: any) => h('b', `${node.name}@${level}:${expanded}`)
      })
    ])
    const cells = wrapper.findAll('b').map(node => node.text())
    expect(cells[0]).toBe('Documents@0:true')
    expect(cells[1]).toBe('Resume@1:false')
  })

  it('lazy 模式跳过滤/排序并使用 totalRecords；空态与加载', () => {
    const lazy = mountTable({ lazy: true, totalRecords: 50, paginator: true, rows: 10 })
    expect(lazy.findAll('.g-treetable__row')).toHaveLength(3)

    const empty = mountTable({ value: [] })
    expect(empty.find('.g-treetable__empty-row').exists()).toBe(true)

    const loading = mountTable({ loading: true })
    expect(loading.find('.g-treetable__loading-overlay').exists()).toBe(true)
    const iconLoading = mountTable({ loading: true, loadingMode: 'icon' })
    expect(iconLoading.find('.g-treetable__loading-row').exists()).toBe(true)
    expect(iconLoading.find('.g-treetable__loading-overlay').exists()).toBe(false)
  })

  it('contextMenu 右键发 update:contextMenuSelection', async () => {
    const wrapper = mountTable({ contextMenu: true })
    await wrapper.findAll('.g-treetable__row')[1].trigger('contextmenu')
    expect(wrapper.emitted('update:contextMenuSelection')?.[0]?.[0]).toMatchObject({ key: '1' })
    expect(wrapper.emitted('row-contextmenu')?.[0]?.[0]).toMatchObject({ node: { key: '1' } })
  })
})
