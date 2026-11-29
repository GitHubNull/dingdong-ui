// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GSpacer from '@/components/ui/layout/GSpacer.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountSpacer(props: Record<string, unknown> = {}) {
  return mount(GSpacer, { props })
}

function expectFlex(wrapper: ReturnType<typeof mount>, grow: number) {
  const style = wrapper.attributes('style') ?? ''
  expect(style).toContain(`flex-grow: ${grow}`)
  expect(style).toContain('flex-shrink: 1')
  expect(style).toContain('flex-basis: 0%')
}

describe('GSpacer', () => {
  it('fills the remaining flex space with the default grow', () => {
    const wrapper = mountSpacer()

    expect(wrapper.element.tagName).toBe('DIV')
    expectFlex(wrapper, 1)
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })

  it('applies a numeric grow factor including zero', () => {
    expectFlex(mountSpacer({ grow: 2 }), 2)
    expectFlex(mountSpacer({ grow: 0 }), 0)
  })

  it('falls back to grow 1 for negative or non-finite values', () => {
    expectFlex(mountSpacer({ grow: -2 }), 1)
    expectFlex(mountSpacer({ grow: Number.NaN }), 1)
  })

  it('supports the as prop and keeps class/style fallthrough', () => {
    const wrapper = mount(GSpacer, {
      props: { as: 'span' },
      attrs: { class: 'custom-spacer', style: 'color: red;' }
    })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('g-spacer')
    expect(wrapper.classes()).toContain('custom-spacer')
    expect(wrapper.attributes('style')).toContain('color: red')
  })
})