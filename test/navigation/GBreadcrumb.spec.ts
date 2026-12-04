// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GBreadcrumb from '@/components/ui/navigation/GBreadcrumb.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const items = [
  { label: '首页', href: '/home' }, { label: '一级', to: '/one' },
  { label: '二级', href: '/two' }, { label: '当前', disabled: true, href: '/now' }
]
const create = (props = {}) => mount(GBreadcrumb, {
  props: { items, linkComponent: 'a', ...props }, global: { plugins: [i18n] }
})

describe('GBreadcrumb 契约', () => {
  it('maxItems 限制实际项数、保留首尾且能展开隐藏路径', async () => {
    const wrapper = create({ maxItems: 2 })
    expect(wrapper.findAll('.g-breadcrumb__link').map(link => link.text())).toEqual(['首页', '当前'])
    await wrapper.find('.g-breadcrumb__overflow').trigger('click')
    expect(wrapper.findAll('.g-breadcrumb__link')).toHaveLength(4)
    await wrapper.findAll('a')[2].trigger('click')
    expect(wrapper.emitted('click')).toEqual([[items[2], 2]])
    await wrapper.setProps({ maxItems: 1 })
    expect(wrapper.findAll('.g-breadcrumb__link').map(link => link.text())).toEqual(['当前'])
    wrapper.unmount()
  })
  it('separator 文本优先于默认图标且插槽仍优先于文本', () => {
    const wrapper = create({ separator: '/' })
    expect(wrapper.find('.g-breadcrumb__separator').text()).toBe('/')
    wrapper.unmount()
    const slotted = mount(GBreadcrumb, {
      props: { items, separator: '/', linkComponent: 'a' },
      slots: { separator: ({ index }: { index: number }) => `分隔${index}` },
      global: { plugins: [i18n] }
    })
    expect(slotted.find('.g-breadcrumb__separator').text()).toBe('分隔0')
    slotted.unmount()
  })
  it('href-only 项渲染可导航链接并发送原始 item/index，禁用项不可点击', async () => {
    const wrapper = create()
    const link = wrapper.findAll('a')[0]
    expect(link.attributes('href')).toBe('/home')
    await link.trigger('click')
    expect(wrapper.emitted('click')).toEqual([[items[0], 0]])
    expect(wrapper.findAll('.g-breadcrumb__link')[3].element.tagName).toBe('SPAN')
    wrapper.unmount()
  })
})
