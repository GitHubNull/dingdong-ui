// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GOrderList from '@/components/ui/display/GOrderList.vue'
import { moveSelected } from '@/components/ui/display/orderListUtils'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const cities = ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen']

function mountOrderList(props: Record<string, unknown> = {}) {
  return mount(GOrderList, {
    props: { modelValue: [...cities], ...props },
    global: { plugins: [i18n] }
  })
}

describe('orderListUtils.moveSelected', () => {
  it('up/down 交换相邻未选中项', () => {
    expect(moveSelected(cities, ['Shanghai'], null, 'up').items).toEqual([
      'Shanghai',
      'Beijing',
      'Guangzhou',
      'Shenzhen'
    ])
    expect(moveSelected(cities, ['Shanghai'], null, 'down').items).toEqual([
      'Beijing',
      'Guangzhou',
      'Shanghai',
      'Shenzhen'
    ])
  })

  it('边界处不移动', () => {
    expect(moveSelected(cities, ['Beijing'], null, 'up').moved).toBe(false)
    expect(moveSelected(cities, ['Shenzhen'], null, 'down').moved).toBe(false)
    expect(moveSelected(cities, [], null, 'up').moved).toBe(false)
  })

  it('top/bottom 保持相对顺序整体移动', () => {
    expect(moveSelected(cities, ['Guangzhou', 'Shanghai'], null, 'top').items).toEqual([
      'Shanghai',
      'Guangzhou',
      'Beijing',
      'Shenzhen'
    ])
    expect(moveSelected(cities, ['Beijing', 'Guangzhou'], null, 'bottom').items).toEqual([
      'Shanghai',
      'Shenzhen',
      'Beijing',
      'Guangzhou'
    ])
  })
})

describe('GOrderList', () => {
  it('autoOptionFocus gives an entry point and keyboard can select and reorder', async () => {
    const wrapper = mount(GOrderList, { attachTo: document.body, props: { modelValue: cities, autoOptionFocus: true }, global: { plugins: [i18n] } })
    const options = wrapper.findAll('.g-orderlist__item')
    expect(options[0].attributes('tabindex')).toBe('0')
    ;(options[0].element as HTMLElement).focus()
    await options[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(options[1].element)
    await options[1].trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('update:selection')?.[0]).toEqual([['Shanghai']])
    await wrapper.findAll('button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen'])
    wrapper.unmount()
  })
  it('applies filterMatchMode to primitive options without filterFields', async () => {
    const wrapper = mountOrderList({ modelValue: ['ab', 'ba', 'cab'], filter: true, filterMatchMode: 'startsWith' })
    await wrapper.find('input').setValue('a')
    expect(wrapper.findAll('.g-orderlist__item').map(n => n.text())).toEqual(['ab'])
    await wrapper.setProps({ filterMatchMode: 'endsWith' })
    expect(wrapper.findAll('.g-orderlist__item').map(n => n.text())).toEqual(['ba'])
  })
  it('渲染列表项与四个控制按钮', () => {
    const wrapper = mountOrderList()
    expect(wrapper.findAll('.g-orderlist__item')).toHaveLength(4)
    expect(wrapper.findAll('.g-orderlist__control')).toHaveLength(4)
  })

  it('未选中时按钮禁用', () => {
    const wrapper = mountOrderList()
    for (const button of wrapper.findAll('.g-orderlist__control')) {
      expect(button.attributes('disabled')).toBeDefined()
    }
  })

  it('点击选中后上移并发出 reorder', async () => {
    const wrapper = mountOrderList()
    await wrapper.findAll('.g-orderlist__item')[1].trigger('click')
    expect(wrapper.emitted('selection-change')?.[0]).toEqual([['Shanghai']])

    const upButton = wrapper.findAll('.g-orderlist__control')[0]
    expect(upButton.attributes('disabled')).toBeUndefined()
    await upButton.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([
      ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen']
    ])
    const reorder = wrapper.emitted('reorder')?.[0]?.[0] as any
    expect(reorder.direction).toBe('up')
  })

  it('metaKeySelection=false 时单击逐项切换', async () => {
    const wrapper = mountOrderList()
    await wrapper.findAll('.g-orderlist__item')[0].trigger('click')
    await wrapper.findAll('.g-orderlist__item')[2].trigger('click')
    expect(wrapper.emitted('selection-change')?.[1]).toEqual([['Beijing', 'Guangzhou']])
    await wrapper.findAll('.g-orderlist__item')[0].trigger('click')
    expect(wrapper.emitted('selection-change')?.[2]).toEqual([['Guangzhou']])
  })

  it('filter 输入过滤可见项', async () => {
    const wrapper = mountOrderList({ filter: true })
    const input = wrapper.find('.g-orderlist__filter-input')
    await input.setValue('shang')
    expect(wrapper.findAll('.g-orderlist__item')).toHaveLength(1)
    expect(wrapper.find('.g-orderlist__item').text()).toBe('Shanghai')
  })

  it('空列表显示 emptyMessage', () => {
    const wrapper = mountOrderList({ modelValue: [], emptyMessage: '什么都没有' })
    expect(wrapper.find('.g-orderlist__empty').text()).toBe('什么都没有')
  })

  it('option 插槽拿到 option/index/selected', async () => {
    const wrapper = mount(GOrderList, {
      props: { modelValue: ['A', 'B'] },
      slots: {
        option: `<template #option="{ option, index, selected }"><span class="opt">{{ index }}:{{ option }}:{{ selected }}</span></template>`
      },
      global: { plugins: [i18n] }
    })
    await wrapper.findAll('.g-orderlist__item')[1].trigger('click')
    const texts = wrapper.findAll('.opt').map(node => node.text())
    expect(texts).toEqual(['0:A:false', '1:B:true'])
  })
})

describe('GOrderList W6 补齐', () => {
  it('过滤时 aria-live 播报匹配数，filterMessage 模板可覆盖', async () => {
    const wrapper = mount(GOrderList, {
      props: { modelValue: ['Apple', 'Banana', 'Cherry'], filter: true },
      global: { plugins: [i18n] }
    })
    const input = wrapper.find('.g-orderlist__filter-input')
    await input.setValue('an')
    const status = wrapper.find('[role="status"]')
    expect(status.exists()).toBe(true)
    expect(status.text()).toContain('1')

    const custom = mount(GOrderList, {
      props: { modelValue: ['Apple'], filter: true, filterMessage: '命中 {0} 项' },
      global: { plugins: [i18n] }
    })
    await custom.find('.g-orderlist__filter-input').setValue('a')
    expect(custom.find('[role="status"]').text()).toBe('命中 1 项')
  })

  it('responsive=false 时不监听断点（无 stacked 类）', () => {
    const wrapper = mount(GOrderList, {
      props: { modelValue: [], responsive: false },
      global: { plugins: [i18n] }
    })
    expect(wrapper.find('.g-orderlist').classes()).not.toContain('g-orderlist--stacked')
  })
})
