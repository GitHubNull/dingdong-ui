// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GViewStackItem from '@/components/ui/layout/GViewStackItem.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountItem(props: Record<string, unknown> = {}, slots: Record<string, string> = { default: 'Item' }) {
  return mount(GViewStackItem, {
    props: { name: 'a', ...props },
    slots
  })
}

describe('GViewStackItem', () => {
  it('renders visibly without a parent stack', () => {
    const wrapper = mountItem()

    expect(wrapper.text()).toBe('Item')
    expect(wrapper.classes()).toContain('g-view-stack__item')
    expect((wrapper.element as HTMLElement).style.display).toBe('')
  })

  it('supports a custom root element', () => {
    const wrapper = mountItem({ as: 'section' })

    expect(wrapper.element.tagName).toBe('SECTION')
  })

  it('keeps class and style fallthrough', () => {
    const wrapper = mount(GViewStackItem, {
      props: { name: 'a' },
      attrs: { class: 'custom-item', style: 'color: red;' },
      slots: { default: 'A' }
    })

    expect(wrapper.classes()).toContain('g-view-stack__item')
    expect(wrapper.classes()).toContain('custom-item')
    expect(wrapper.attributes('style')).toContain('color: red')
  })
})