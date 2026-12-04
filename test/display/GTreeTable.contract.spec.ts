// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import GColumn from '@/components/ui/display/GColumn.vue'
import GTreeTable from '@/components/ui/display/GTreeTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const global = { plugins: [i18n] }

describe('TreeTable 公开功能审查', () => {
  it('strict 筛选父节点命中时仍排除不命中的后代', () => {
    const wrapper = mount(GTreeTable, {
      props: { value: [{ key: 'p', name: 'Match', children: [{ key: 'c', name: 'Other' }] }],
        expandedKeys: { p: true }, filterMode: 'strict', filters: { name: { value: 'Match', matchMode: 'equals' } } },
      slots: { default: () => h(GColumn, { field: 'name' }) }, global
    })
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.find('tbody').text()).not.toContain('Other')
    wrapper.unmount()
  })
  it('dataKey 自定义字段统一用于展开、选择与级联，事件仍返回原节点', async () => {
    const child = { id: 0, name: 'Child' }
    const root = { id: 7, name: 'Root', children: [child] }
    const wrapper = mount(GTreeTable, {
      props: { value: [root], dataKey: 'id', expandedKeys: { '7': true }, selectionMode: 'checkbox' },
      slots: { default: () => h(GColumn, { field: 'name' }) }, global
    })
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    await wrapper.find('tbody input').setValue(true)
    expect(wrapper.emitted('update:selectionKeys')?.[0]?.[0]).toEqual({
      '7': { checked: true, partialChecked: false }, '0': { checked: true, partialChecked: false }
    })
    expect(wrapper.emitted('node-select')?.[0]?.[0]).toEqual(root)
    await wrapper.find('.g-treetable__toggler').trigger('click')
    expect(wrapper.emitted('update:expandedKeys')?.[0]?.[0]).toEqual({})
    expect(root).not.toHaveProperty('key')
    wrapper.unmount()
  })
})
