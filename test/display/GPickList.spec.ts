// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import GPickList from '@/components/ui/display/GPickList.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const source = [
  { id: 1, label: 'Shanghai' },
  { id: 2, label: 'Beijing' },
  { id: 3, label: 'Guangzhou' }
]
const target = [{ id: 4, label: 'Shenzhen' }]

function mountPickList(props: Record<string, unknown> = {}, slots: Record<string, any> = {}) {
  return mount(GPickList, {
    props: { modelValue: [[...source], [...target]], dataKey: 'id', ...props },
    slots,
    global: { plugins: [i18n] }
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const last = (arr?: any[]): any => arr?.[arr.length - 1]

describe('GPickList', () => {
  it('does not resurrect stale selections or duplicate items already in the other pane', async () => {
    const wrapper = mountPickList({ selection: [[source[0], { id: 99, label: 'stale' }], []] })
    await wrapper.setProps({ modelValue: [[source[1]], [source[0], target[0]]] })
    const button = wrapper.findAll('.g-picklist__transfer button')[0]
    expect(button.attributes('disabled')).toBeDefined()
    await button.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
  it('渲染双面板与默认标题', () => {
    const wrapper = mountPickList()
    const panes = wrapper.findAll('.g-picklist__pane')
    expect(panes).toHaveLength(2)
    expect(panes[0].find('.g-picklist__pane-header').text()).toBe('来源')
    expect(panes[1].find('.g-picklist__pane-header').text()).toBe('目标')
    expect(panes[0].findAll('.g-picklist__option')).toHaveLength(3)
    expect(panes[1].findAll('.g-picklist__option')).toHaveLength(1)
  })

  it('点击选择 + move-to-target 转移并清空来源选择', async () => {
    const wrapper = mountPickList()
    const firstOption = wrapper.findAll('.g-picklist__pane')[0].findAll('.g-picklist__option')[0]
    await firstOption.trigger('click')
    expect(wrapper.emitted('update:selection')?.[0]?.[0]).toEqual([[source[0]], []])

    const transferButtons = wrapper.findAll('.g-picklist__transfer .g-picklist__control-button')
    // 顺序：到目标 / 全部到目标 / 到来源 / 全部到来源
    await transferButtons[0].trigger('click')
    const update = wrapper.emitted('update:modelValue')?.[0]?.[0] as any[][]
    expect(update[0].map((i: any) => i.id)).toEqual([2, 3])
    expect(update[1].map((i: any) => i.id)).toEqual([4, 1])
    expect((wrapper.emitted('move-to-target')?.[0]?.[0] as any).items).toEqual([source[0]])
    // 选择被清空
    expect(last(wrapper.emitted('update:selection'))?.[0]).toEqual([[], []])
  })

  it('move-all-to-target 移动全部来源项', async () => {
    const wrapper = mountPickList()
    const transferButtons = wrapper.findAll('.g-picklist__transfer .g-picklist__control-button')
    await transferButtons[1].trigger('click')
    const update = wrapper.emitted('update:modelValue')?.[0]?.[0] as any[][]
    expect(update[0]).toEqual([])
    expect(update[1].map((i: any) => i.id)).toEqual([4, 1, 2, 3])
    expect(wrapper.emitted('move-all-to-target')).toBeTruthy()
  })

  it('move-to-source 反向转移', async () => {
    const wrapper = mountPickList()
    const targetOption = wrapper.findAll('.g-picklist__pane')[1].findAll('.g-picklist__option')[0]
    await targetOption.trigger('click')
    const transferButtons = wrapper.findAll('.g-picklist__transfer .g-picklist__control-button')
    await transferButtons[2].trigger('click')
    const update = wrapper.emitted('update:modelValue')?.[0]?.[0] as any[][]
    expect(update[0].map((i: any) => i.id)).toEqual([1, 2, 3, 4])
    expect(update[1]).toEqual([])
    expect(wrapper.emitted('move-to-source')).toBeTruthy()
  })

  it('面板内重排：选中项上移发 move-up', async () => {
    const wrapper = mountPickList()
    const panes = wrapper.findAll('.g-picklist__pane')
    await panes[0].findAll('.g-picklist__option')[1].trigger('click')
    const controls = wrapper.findAll('.g-picklist__controls--source .g-picklist__control-button')
    await controls[0].trigger('click')
    const update = wrapper.emitted('update:modelValue')?.[0]?.[0] as any[][]
    expect(update[0].map((i: any) => i.id)).toEqual([2, 1, 3])
    expect(wrapper.emitted('move-up')).toBeTruthy()
  })

  it('未选中时转移与重排按钮禁用', () => {
    const wrapper = mountPickList()
    const transferButtons = wrapper.findAll('.g-picklist__transfer .g-picklist__control-button')
    expect(transferButtons[0].attributes('disabled')).toBeDefined()
    expect(transferButtons[1].attributes('disabled')).toBeUndefined()
    expect(transferButtons[2].attributes('disabled')).toBeDefined()
    expect(transferButtons[3].attributes('disabled')).toBeUndefined()
    const paneControls = wrapper.findAll('.g-picklist__controls--source .g-picklist__control-button')
    expect(paneControls[0].attributes('disabled')).toBeDefined()
  })

  it('metaKeySelection 多选与范围选择', async () => {
    const wrapper = mountPickList()
    const options = wrapper.findAll('.g-picklist__pane')[0].findAll('.g-picklist__option')
    await options[0].trigger('click')
    await options[2].trigger('click', { ctrlKey: true })
    expect(last(wrapper.emitted('update:selection'))?.[0]?.[0]).toHaveLength(2)
  })

  it('筛选输入过滤选项并显示筛选空态', async () => {
    const wrapper = mountPickList({ showSourceFilter: true })
    const input = wrapper.findAll('.g-picklist__pane')[0].find('.g-picklist__filter-input')
    expect(input.exists()).toBe(true)
    await input.setValue('bei')
    let options = wrapper.findAll('.g-picklist__pane')[0].findAll('.g-picklist__option')
    expect(options).toHaveLength(1)
    expect(options[0].text()).toContain('Beijing')

    await input.setValue('xyz')
    expect(wrapper.findAll('.g-picklist__pane')[0].findAll('.g-picklist__option')).toHaveLength(0)
    expect(wrapper.findAll('.g-picklist__pane')[0].find('.g-picklist__empty').exists()).toBe(true)
  })

  it('option/sourceheader/targetheader 插槽', () => {
    const wrapper = mountPickList({}, {
      option: ({ option }: any) => h('i', `*${option.label}`),
      sourceheader: () => h('b', '可用'),
      targetheader: () => h('b', '已选')
    })
    expect(wrapper.findAll('i')[0].text()).toBe('*Shanghai')
    expect(wrapper.findAll('b').map(node => node.text())).toEqual(['可用', '已选'])
  })

  it('空列表显示 emptyMessage', () => {
    const wrapper = mountPickList({ modelValue: [[], []], emptyMessage: '空空如也' })
    const empties = wrapper.findAll('.g-picklist__empty')
    expect(empties).toHaveLength(2)
    expect(empties[0].text()).toBe('空空如也')
  })

  it('showSourceControls=false 隐藏来源重排按钮', () => {
    const wrapper = mountPickList({ showSourceControls: false })
    expect(wrapper.find('.g-picklist__controls--source').exists()).toBe(false)
    expect(wrapper.find('.g-picklist__controls--target').exists()).toBe(true)
  })
})
