// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import GColumn from '@/components/ui/display/GColumn.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import GTreeTable from '@/components/ui/display/GTreeTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const rows = [{ id: 1, key: 'a', name: 'A' }, { id: 2, key: 'b', name: 'B' }]
const global = { plugins: [i18n] }

describe('表格公开状态契约审查', () => {
  it.each([GDataTable, GTreeTable])('contextMenuSelection 受控输入与右键镜像真实反映到行 (%#)', async Table => {
    const wrapper = mount(Table as any, {
      props: { value: rows, dataKey: 'id', contextMenu: true, contextMenuSelection: { ...rows[1] } },
      slots: { default: () => h(GColumn, { field: 'name' }) }, global
    })
    const selected = () => wrapper.findAll('tbody tr').map(row => row.classes().some(c => c.endsWith('--context-selected')))
    expect(selected()).toEqual([false, true])
    await wrapper.find('tbody tr').trigger('contextmenu')
    expect(selected()).toEqual([true, false])
    expect(wrapper.emitted('update:contextMenuSelection')?.[0]?.[0]).toEqual(rows[0])
    await wrapper.setProps({ contextMenuSelection: null })
    expect(selected()).toEqual([false, false])
    wrapper.unmount()
  })
  it('初始 selectAll=true 消费当前页且分页切换保持受控全选', async () => {
    const wrapper = mount(GDataTable, {
      props: { value: rows, dataKey: 'id', paginator: true, rows: 1, selectAll: true, selectionMode: 'multiple' },
      slots: { default: () => h(GColumn, { selectionMode: 'multiple' }) }, global
    })
    expect((wrapper.find('tbody input').element as HTMLInputElement).checked).toBe(true)
    await wrapper.setProps({ first: 1 })
    expect((wrapper.find('tbody input').element as HTMLInputElement).checked).toBe(true)
    wrapper.unmount()
  })
  it('editingRows 外部初始行使用副本，内部 emit 的键数组回写不退出编辑', async () => {
    const value = rows.map(row => ({ ...row }))
    const wrapper = mount(GDataTable, {
      props: { value, dataKey: 'id', editMode: 'row', editingRows: { '1': true } },
      slots: { default: () => [h(GColumn, { rowEditor: true }), h(GColumn, { field: 'name' }, {
        editor: ({ data }: any) => h('input', { class: 'edit', value: data.name,
          onInput: (e: Event) => { data.name = (e.target as HTMLInputElement).value } })
      })] }, global
    })
    await wrapper.find('.edit').setValue('Changed')
    expect(value[0].name).toBe('A')
    await wrapper.setProps({ editingRows: ['1'] })
    expect(wrapper.find('.edit').exists()).toBe(true)
    await wrapper.findAll('.g-datatable__row-editor-button')[0].trigger('click')
    expect(wrapper.emitted('row-edit-save')?.[0]?.[0]).toMatchObject({ newData: { name: 'Changed' } })
    wrapper.unmount()
  })
  it.each(['single', 'multiple'] as const)('仅列 selectionMode=%s 也能选择且保持相应数据形态', async mode => {
    const wrapper = mount(GDataTable, {
      props: { value: rows, dataKey: 'id' },
      slots: { default: () => [h(GColumn, { selectionMode: mode }), h(GColumn, { field: 'name' })] }, global
    })
    const inputs = wrapper.findAll('tbody input')
    await inputs[0].setValue(true)
    expect(wrapper.emitted('update:selection')?.[0]?.[0]).toEqual(mode === 'single' ? rows[0] : [rows[0]])
    await inputs[1].setValue(true)
    const updates = wrapper.emitted('update:selection')!
    expect(updates[updates.length - 1][0]).toEqual(mode === 'single' ? rows[1] : rows)
    wrapper.unmount()
  })
  it.each([GDataTable, GTreeTable])('外部 filters 改值和清除同步已渲染的行式输入 (%#)', async Table => {
    const wrapper = mount(Table as any, {
      props: { value: rows, filterDisplay: 'row', filters: { name: { value: 'A', matchMode: 'contains' } } },
      slots: { default: () => h(GColumn, { field: 'name' }) }, global
    })
    expect((wrapper.find('thead input').element as HTMLInputElement).value).toBe('A')
    await wrapper.setProps({ filters: { name: { value: 'B', matchMode: 'equals' } } })
    expect((wrapper.find('thead input').element as HTMLInputElement).value).toBe('B')
    await wrapper.setProps({ filters: {} })
    expect((wrapper.find('thead input').element as HTMLInputElement).value).toBe('')
    expect(wrapper.emitted('update:filters')).toBeUndefined()
    wrapper.unmount()
  })
})
