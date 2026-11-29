// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'

import GViewStack from '@/components/ui/layout/GViewStack.vue'
import GViewStackItem from '@/components/ui/layout/GViewStackItem.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function item(name: string | number, label: string) {
  return h(GViewStackItem, { name }, () => h('span', { 'data-test': label }, label))
}

function mountStack(
  props: { modelValue: string | number; lazy?: boolean },
  children: ReturnType<typeof item>[]
) {
  return mount(GViewStack, {
    props,
    slots: { default: () => children }
  })
}

function display(wrapper: ReturnType<typeof mount>, testId: string): string {
  const target = wrapper.find(`[data-test="${testId}"]`).element
  const item = target instanceof HTMLElement ? target.closest('.g-view-stack__item') : null
  return item instanceof HTMLElement ? item.style.display : ''
}

describe('GViewStack', () => {
  it('shows only the matching item initially', () => {
    const wrapper = mountStack({ modelValue: 'a' }, [item('a', 'a'), item('b', 'b')])

    expect(wrapper.findAll('.g-view-stack__item')).toHaveLength(2)
    expect(display(wrapper, 'a')).toBe('')
    expect(display(wrapper, 'b')).toBe('none')
  })

  it('switches the visible item when modelValue changes', async () => {
    const wrapper = mountStack({ modelValue: 'a' }, [item('a', 'a'), item('b', 'b')])

    await wrapper.setProps({ modelValue: 'b' })

    expect(display(wrapper, 'a')).toBe('none')
    expect(display(wrapper, 'b')).toBe('')
  })

  it('keeps all items mounted when lazy is false', () => {
    const wrapper = mountStack({ modelValue: 'a', lazy: false }, [item('a', 'a'), item('b', 'b')])

    expect(wrapper.find('[data-test="b"]').exists()).toBe(true)
    expect(display(wrapper, 'b')).toBe('none')
  })

  it('mounts items on first activation and keeps them when lazy is true', async () => {
    const wrapper = mountStack({ modelValue: 'a', lazy: true }, [item('a', 'a'), item('b', 'b')])

    expect(wrapper.find('[data-test="b"]').exists()).toBe(false)

    await wrapper.setProps({ modelValue: 'b' })
    expect(wrapper.find('[data-test="b"]').exists()).toBe(true)
    expect(display(wrapper, 'b')).toBe('')

    await wrapper.setProps({ modelValue: 'a' })
    expect(wrapper.find('[data-test="b"]').exists()).toBe(true)
    expect(display(wrapper, 'b')).toBe('none')
  })

  it('retains child state after switching away and back', async () => {
    const Counter = defineComponent({
      setup() {
        const count = ref(0)
        return () =>
          h(
            'button',
            {
              'data-test': 'counter',
              onClick: () => {
                count.value += 1
              }
            },
            String(count.value)
          )
      }
    })

    const wrapper = mount(GViewStack, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [
          h(GViewStackItem, { name: 'a' }, () => h(Counter)),
          h(GViewStackItem, { name: 'b' }, () => h('span', { 'data-test': 'b' }, 'B'))
        ]
      }
    })

    await wrapper.find('[data-test="counter"]').trigger('click')
    expect(wrapper.find('[data-test="counter"]').text()).toBe('1')

    await wrapper.setProps({ modelValue: 'b' })
    await wrapper.setProps({ modelValue: 'a' })

    expect(wrapper.find('[data-test="counter"]').text()).toBe('1')
  })

  it('hides all items when no item matches without throwing', () => {
    const wrapper = mountStack({ modelValue: 'missing' }, [item('a', 'a')])

    expect(wrapper.find('[data-test="a"]').exists()).toBe(true)
    expect(display(wrapper, 'a')).toBe('none')
  })

  it('compares names with strict equality', () => {
    const wrapper = mountStack({ modelValue: '1' }, [item(1, 'number')])

    expect(display(wrapper, 'number')).toBe('none')
  })

  it('does not add tab semantics', () => {
    const wrapper = mountStack({ modelValue: 'a' }, [item('a', 'a')])

    expect(wrapper.find('[role="tablist"]').exists()).toBe(false)
    expect(wrapper.find('[role="tabpanel"]').exists()).toBe(false)
  })

  it('keeps class and style fallthrough on the root', () => {
    const wrapper = mount(GViewStack, {
      props: { modelValue: 'a' },
      attrs: { class: 'custom-stack', style: 'color: red;' },
      slots: { default: () => [item('a', 'a')] }
    })

    expect(wrapper.classes()).toContain('g-view-stack')
    expect(wrapper.classes()).toContain('custom-stack')
    expect(wrapper.attributes('style')).toContain('color: red')
  })
})