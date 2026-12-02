// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GTree from '@/components/ui/display/GTree.vue'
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
      label: 'Documents',
      children: [
        { key: '0-0', label: 'Work' },
        { key: '0-1', label: 'Home' }
      ]
    },
    { key: '1', label: 'Pictures' }
  ]
}

function mountTree(props: Record<string, unknown> = {}) {
  return mount(GTree, {
    props: { value: makeNodes(), ...props },
    global: { plugins: [i18n] }
  })
}

describe('GTree', () => {
  it('渲染顶层节点，子节点默认隐藏', () => {
    const wrapper = mountTree()
    const labels = wrapper.findAll('.g-tree__node-label').map(n => n.text())
    expect(labels).toEqual(['Documents', 'Pictures'])
  })

  it('toggler 展开子节点并发事件', async () => {
    const wrapper = mountTree({ expandedKeys: {} })
    await wrapper.find('.g-tree__toggler').trigger('click')
    expect(wrapper.emitted('update:expandedKeys')?.[0]).toEqual([{ '0': true }])
    expect(wrapper.emitted('node-expand')?.[0]?.[0]).toMatchObject({ key: '0' })

    await wrapper.setProps({ expandedKeys: { '0': true } })
    const labels = wrapper.findAll('.g-tree__node-label').map(n => n.text())
    expect(labels).toEqual(['Documents', 'Work', 'Home', 'Pictures'])
  })

  it('lazy 模式：leaf:false 无 children 仍显示 toggler，node.loading 显示加载图标', async () => {
    const lazyNodes: TreeNode[] = [
      { key: 'L0', label: 'Lazy 0', leaf: false },
      { key: 'L1', label: 'Lazy 1', leaf: false, loading: true }
    ]
    const wrapper = mount(GTree, {
      props: { value: lazyNodes, loadingMode: 'icon' },
      global: { plugins: [i18n] }
    })
    const togglers = wrapper.findAll('button.g-tree__toggler')
    expect(togglers).toHaveLength(2)
    expect(wrapper.find('.g-tree__toggler-spinner').exists()).toBe(true)
    await togglers[0].trigger('click')
    expect(wrapper.emitted('node-expand')?.[0]?.[0]).toMatchObject({ key: 'L0' })
  })

  it('single 选择：点击选中并发出 node-select', async () => {
    const wrapper = mountTree({ selectionMode: 'single', selectionKeys: {} })
    await wrapper.findAll('.g-tree__node-content')[1].trigger('click')
    expect(wrapper.emitted('node-select')?.[0]?.[0]).toMatchObject({ key: '1' })
    expect(wrapper.emitted('update:selectionKeys')?.[0]).toEqual([{ '1': { checked: true, partialChecked: false } }])
    expect(wrapper.emitted('node-click')?.[0]?.[0]).toMatchObject({ node: expect.objectContaining({ key: '1' }) })
  })

  it('multiple + metaKeySelection=false：逐项切换', async () => {
    const wrapper = mountTree({
      selectionMode: 'multiple',
      metaKeySelection: false,
      selectionKeys: {}
    })
    const contents = wrapper.findAll('.g-tree__node-content')
    await contents[0].trigger('click')
    await contents[1].trigger('click')
    const last = wrapper.emitted('update:selectionKeys')?.[1]?.[0] as any
    expect(Object.keys(last)).toEqual(['0', '1'])
  })

  it('checkbox 级联：勾选父节点带上子节点', async () => {
    const wrapper = mountTree({ selectionMode: 'checkbox', selectionKeys: {}, expandedKeys: { '0': true } })
    const boxes = wrapper.findAll('.g-tree__checkbox')
    await boxes[0].setValue(true)
    const keys = wrapper.emitted('update:selectionKeys')?.[0]?.[0] as any
    expect(keys['0'].checked).toBe(true)
    expect(keys['0-0'].checked).toBe(true)
    expect(keys['0-1'].checked).toBe(true)
    expect(wrapper.emitted('node-select')?.[0]?.[0]).toMatchObject({ key: '0' })
  })

  it('checkbox 部分选中：父节点 partialChecked', async () => {
    const wrapper = mountTree({ selectionMode: 'checkbox', selectionKeys: {}, expandedKeys: { '0': true } })
    const boxes = wrapper.findAll('.g-tree__checkbox')
    await boxes[1].setValue(true)
    const keys = wrapper.emitted('update:selectionKeys')?.[0]?.[0] as any
    expect(keys['0-0'].checked).toBe(true)
    expect(keys['0'].partialChecked).toBe(true)
  })

  it('过滤 lenient 命中保留子树且自动展开', async () => {
    const wrapper = mountTree({ filter: true })
    const input = wrapper.find('.g-tree__filter-input')
    await input.setValue('work')
    const labels = wrapper.findAll('.g-tree__node-label').map(n => n.text())
    expect(labels).toEqual(['Documents', 'Work'])
    expect(wrapper.emitted('filter')?.[0]?.[0]).toMatchObject({ filter: 'work' })
  })

  it('过滤 strict 只保留命中链', async () => {
    const wrapper = mountTree({ filter: true, filterMode: 'strict' })
    await wrapper.find('.g-tree__filter-input').setValue('documents')
    const labels = wrapper.findAll('.g-tree__node-label').map(n => n.text())
    expect(labels).toEqual(['Documents'])
  })

  it('loading mask 遮罩与空态', () => {
    const wrapper = mountTree({ loading: true, value: [] })
    expect(wrapper.find('.g-tree__loading-mask').exists()).toBe(true)
    expect(wrapper.find('.g-tree__empty').exists()).toBe(true)
  })

  it('node.loading + loadingMode=icon 在 toggler 显示旋转图标', () => {
    const wrapper = mountTree({
      loadingMode: 'icon',
      value: [{ key: '0', label: 'L', loading: true, children: [{ key: '0-0', label: 'c' }] }]
    })
    expect(wrapper.find('.g-tree__toggler-spinner').exists()).toBe(true)
  })

  it('节点类型插槽优先于默认插槽', () => {
    const wrapper = mount(GTree, {
      props: { value: [{ key: '0', label: 'Plain' }, { key: '1', label: 'URL', type: 'url' }] },
      slots: {
        default: `<template #default="{ node }"><span class="slot-default">{{ node.label }}</span></template>`,
        url: `<template #url="{ node }"><a class="slot-url">{{ node.label }}</a></template>`
      },
      global: { plugins: [i18n] }
    })
    expect(wrapper.find('.slot-default').text()).toBe('Plain')
    expect(wrapper.find('.slot-url').text()).toBe('URL')
  })

  it('highlightOnSelect 使用浅色高亮类', () => {
    const wrapper = mountTree({ selectionMode: 'single', highlightOnSelect: true })
    expect(wrapper.classes()).toContain('g-tree--highlight')
  })
})

describe('GTree W6 补齐：根加载图标', () => {
  it('loading + loadingMode=icon 渲染根指示条；loadingIcon 自定义类', () => {
    const wrapper = mountTree({ loading: true, loadingMode: 'icon', loadingIcon: 'fas fa-rotate', value: [] })
    const indicator = wrapper.find('.g-tree__loading-indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.find('.g-tree__loading-icon').classes()).toContain('fa-rotate')
    expect(wrapper.find('.g-tree__loading-mask').exists()).toBe(false)
  })

  it('loading + mask 模式 loadingIcon 覆盖默认图标', () => {
    const wrapper = mountTree({ loading: true, loadingIcon: 'fas fa-spin-custom', value: [] })
    expect(wrapper.find('.g-tree__loading-mask .g-tree__loading-icon').classes()).toContain('fa-spin-custom')
  })
})
