// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import GTabs from '@/components/ui/navigation/GTabs.vue'
import GTabPanel from '@/components/ui/navigation/GTabPanel.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const tabs = [{ name: 'a', label: 'A' }, { name: '', label: '空' }]

describe('GTabs/GTabPanel 契约', () => {
  it('导航按钮不是表单提交按钮', () => {
    const wrapper = mount(GTabs, { props: { tabs } })
    expect((wrapper.find('button').element as HTMLButtonElement).type).toBe('button')
    wrapper.unmount()
  })
  it('显式空字符串 tab 名仍是受控激活值', async () => {
    const wrapper = mount(GTabs, { props: { tabs, modelValue: '' } })
    expect(wrapper.find('.g-tabs__nav-item--active').text()).toBe('空')
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
    expect(wrapper.emitted('tab-change')).toEqual([['a']])
    expect(wrapper.find('.g-tabs__nav-item--active').text()).toBe('空')
    await wrapper.setProps({ modelValue: 'a' })
    expect(wrapper.find('.g-tabs__nav-item--active').text()).toBe('A')
    wrapper.unmount()
  })
})
