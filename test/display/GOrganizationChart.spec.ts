// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import GOrganizationChart from '@/components/ui/display/GOrganizationChart.vue'
import { i18n } from '@/i18n'
import type { TreeNode } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function makeRoot(): TreeNode {
  return {
    key: 'ceo',
    label: 'CEO',
    children: [
      {
        key: 'cto',
        label: 'CTO',
        children: [
          { key: 'dev', label: 'Dev Lead' },
          { key: 'qa', label: 'QA Lead' }
        ]
      },
      { key: 'cfo', label: 'CFO' }
    ]
  }
}

function mountChart(props: Record<string, unknown> = {}, slots: Record<string, any> = {}) {
  return mount(GOrganizationChart, {
    props: { value: makeRoot(), ...props },
    slots,
    global: { plugins: [i18n] }
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const last = (arr?: any[]): any => arr?.[arr.length - 1]

describe('GOrganizationChart', () => {
  it('selectable alone enables single selection while nonselectable nodes stay inert', async () => {
    const wrapper = mountChart({ selectable: true, value: [{ key: 'a', label: 'A' }, { key: 'b', label: 'B', selectable: false }] })
    await wrapper.findAll('.g-orgchart__node')[0].trigger('click')
    expect(wrapper.emitted('update:selectionKeys')?.[0]?.[0]).toEqual({ a: { checked: true, partialChecked: false } })
    await wrapper.findAll('.g-orgchart__node')[1].trigger('click')
    expect(wrapper.emitted('update:selectionKeys')).toHaveLength(1)
  })
  it('渲染树形结构与连接线容器', () => {
    const wrapper = mountChart()
    expect(wrapper.findAll('.g-orgchart__node')).toHaveLength(5)
    expect(wrapper.find('.g-orgchart').attributes('role')).toBe('tree')
    const items = wrapper.findAll('.g-orgchart__item')
    expect(items).toHaveLength(5)
    // CTO 的子层
    expect(wrapper.findAll('.g-orgchart__children').length).toBe(2)
  })

  it('单根或数组根均可', () => {
    const wrapper = mount(GOrganizationChart, {
      props: { value: [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }] },
      global: { plugins: [i18n] }
    })
    expect(wrapper.findAll('.g-orgchart__node')).toHaveLength(2)
  })

  it('single 选择：点击选中/再点取消', async () => {
    const wrapper = mountChart({ selectionMode: 'single' })
    const nodes = wrapper.findAll('.g-orgchart__node')
    await nodes[1].trigger('click')
    expect(wrapper.emitted('update:selectionKeys')?.[0]?.[0]).toEqual({
      cto: { checked: true, partialChecked: false }
    })
    expect(wrapper.emitted('node-select')?.[0]?.[0]).toMatchObject({ key: 'cto' })

    await wrapper.setProps({ selectionKeys: { cto: { checked: true } } })
    await wrapper.findAll('.g-orgchart__node')[1].trigger('click')
    expect(last(wrapper.emitted('update:selectionKeys'))?.[0]).toEqual({})
    expect(wrapper.emitted('node-unselect')?.[0]?.[0]).toMatchObject({ key: 'cto' })
  })

  it('multiple 逐项切换互不清除', async () => {
    const wrapper = mountChart({ selectionMode: 'multiple' })
    const nodes = wrapper.findAll('.g-orgchart__node')
    await nodes[1].trigger('click')
    await wrapper.setProps({ selectionKeys: { cto: { checked: true } } })
    await wrapper.findAll('.g-orgchart__node')[4].trigger('click')
    const keys = last(wrapper.emitted('update:selectionKeys'))?.[0] as Record<string, any>
    expect(Object.keys(keys).sort()).toEqual(['cfo', 'cto'])
  })

  it('checkbox 模式渲染可见复选框，勾选走级联且不触发节点点击', async () => {
    const wrapper = mountChart({ selectionMode: 'checkbox' })
    const checkboxes = wrapper.findAll('.g-orgchart__checkbox')
    expect(checkboxes).toHaveLength(5)
    // 勾选 cto 复选框：级联选中 cto+dev+qa，ceo partial
    await checkboxes[1].setValue(true)
    const keys = wrapper.emitted('update:selectionKeys')?.[0]?.[0] as Record<string, any>
    expect(Object.keys(keys).sort()).toEqual(['ceo', 'cto', 'dev', 'qa'])
    // click.stop：复选框点击不冒泡到节点（不会产生第二次 toggle）
    expect(wrapper.emitted('update:selectionKeys')).toHaveLength(1)
    // 非 checkbox 模式不渲染复选框
    const single = mountChart({ selectionMode: 'single' })
    expect(single.find('.g-orgchart__checkbox').exists()).toBe(false)
  })

  it('checkbox 级联选中与 partial', async () => {
    const wrapper = mountChart({ selectionMode: 'checkbox' })
    // 点击 CTO → cto + dev + qa，ceo 向上刷新为 partial
    await wrapper.findAll('.g-orgchart__node')[1].trigger('click')
    let keys = wrapper.emitted('update:selectionKeys')?.[0]?.[0] as Record<string, any>
    expect(Object.keys(keys).sort()).toEqual(['ceo', 'cto', 'dev', 'qa'])
    expect(keys.ceo).toEqual({ checked: false, partialChecked: true })

    await wrapper.setProps({ selectionKeys: keys })
    // 取消 dev → cto partial
    await wrapper.findAll('.g-orgchart__node')[2].trigger('click')
    keys = last(wrapper.emitted('update:selectionKeys'))?.[0] as Record<string, any>
    expect(keys.cto).toEqual({ checked: false, partialChecked: true })
    expect(keys.dev).toBeUndefined()
    expect(keys.qa).toEqual({ checked: true, partialChecked: false })
    // partial 样式
    expect(wrapper.findAll('.g-orgchart__node')[1].classes()).toContain('g-orgchart__node--partial')
  })

  it('collapsible 折叠子树并发 update:collapsedKeys', async () => {
    const wrapper = mountChart({ collapsible: true })
    expect(wrapper.findAll('.g-orgchart__node')).toHaveLength(5)
    const togglers = wrapper.findAll('.g-orgchart__toggler')
    expect(togglers.length).toBeGreaterThan(0)
    await togglers[0].trigger('click')
    expect(wrapper.emitted('update:collapsedKeys')?.[0]).toEqual([{ ceo: true }])
    await wrapper.setProps({ collapsedKeys: { ceo: true } })
    expect(wrapper.findAll('.g-orgchart__node')).toHaveLength(1)
    expect(wrapper.find('.g-orgchart__item').attributes('aria-expanded')).toBe('false')
  })

  it('默认插槽拿到 node/selected/collapsed/toggleSelection', async () => {
    const wrapper = mountChart(
      { selectionMode: 'single' },
      {
        default: ({ node, selected, toggleSelection }: any) =>
          h('button', { class: 'custom-node', onClick: (e: MouseEvent) => toggleSelection(e) }, `${node.label}:${selected}`)
      }
    )
    const buttons = wrapper.findAll('.custom-node')
    expect(buttons).toHaveLength(5)
    expect(buttons[0].text()).toBe('CEO:false')
    await buttons[0].trigger('click')
    expect(wrapper.emitted('update:selectionKeys')?.[0]?.[0]).toEqual({
      ceo: { checked: true, partialChecked: false }
    })
    expect(wrapper.emitted('update:selectionKeys')).toHaveLength(1)
    expect(wrapper.find('.custom-node').text()).toBe('CEO:true')
  })

  it('gap 生成 CSS 变量', () => {
    const wrapper = mountChart({ gap: [20, 30] })
    const style = wrapper.find('.g-orgchart').attributes('style')
    expect(style).toContain('--g-orgchart-gap-x: 20px')
    expect(style).toContain('--g-orgchart-gap-y: 30px')
  })
})
