// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GStack from '@/components/ui/layout/GStack.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountStack(props: Record<string, unknown> = {}) {
  return mount(GStack, {
    props,
    slots: { default: '内容' }
  })
}

describe('GStack', () => {
  it('renders the documented defaults on a div root', () => {
    const wrapper = mountStack()
    const classes = wrapper.classes()

    expect(wrapper.element.tagName).toBe('DIV')
    expect(classes).toContain('g-stack')
    expect(classes).toContain('g-stack--row')
    expect(classes).toContain('g-stack--gap-md')
    expect(classes).toContain('g-stack--align-stretch')
    expect(classes).toContain('g-stack--justify-start')
    expect(classes).not.toContain('g-stack--wrap')
    expect(classes).not.toContain('g-stack--inline')
    expect(wrapper.text()).toBe('内容')
  })

  it('maps every gap value to a static class', () => {
    const cases: Array<[string, string]> = [
      ['none', 'g-stack--gap-none'],
      ['xs', 'g-stack--gap-xs'],
      ['sm', 'g-stack--gap-sm'],
      ['md', 'g-stack--gap-md'],
      ['lg', 'g-stack--gap-lg'],
      ['xl', 'g-stack--gap-xl']
    ]

    for (const [gap, className] of cases) {
      expect(mountStack({ gap }).classes()).toContain(className)
    }
  })

  it('maps every align value to a static class', () => {
    const cases: Array<[string, string]> = [
      ['start', 'g-stack--align-start'],
      ['center', 'g-stack--align-center'],
      ['end', 'g-stack--align-end'],
      ['stretch', 'g-stack--align-stretch'],
      ['baseline', 'g-stack--align-baseline']
    ]

    for (const [align, className] of cases) {
      expect(mountStack({ align }).classes()).toContain(className)
    }
  })

  it('maps every justify value to a static class', () => {
    const cases: Array<[string, string]> = [
      ['start', 'g-stack--justify-start'],
      ['center', 'g-stack--justify-center'],
      ['end', 'g-stack--justify-end'],
      ['between', 'g-stack--justify-between'],
      ['around', 'g-stack--justify-around'],
      ['evenly', 'g-stack--justify-evenly']
    ]

    for (const [justify, className] of cases) {
      expect(mountStack({ justify }).classes()).toContain(className)
    }
  })

  it('supports column, wrap and inline modifiers', () => {
    const wrapper = mountStack({ direction: 'column', wrap: true, inline: true })
    const classes = wrapper.classes()

    expect(classes).toContain('g-stack--column')
    expect(classes).toContain('g-stack--wrap')
    expect(classes).toContain('g-stack--inline')
  })

  it('renders a single custom root without a wrapper', () => {
    const wrapper = mountStack({ as: 'nav' })

    expect(wrapper.element.tagName).toBe('NAV')
    expect(wrapper.element.children).toHaveLength(0)
  })

  it('falls back to the default gap for unknown runtime values', () => {
    const wrapper = mountStack({ gap: 'huge' })

    expect(wrapper.classes()).toContain('g-stack--gap-md')
  })

  it('keeps class and style fallthrough', () => {
    const wrapper = mount(GStack, {
      attrs: { class: 'custom-stack', style: 'color: red;' },
      slots: { default: 'A' }
    })

    expect(wrapper.classes()).toContain('g-stack')
    expect(wrapper.classes()).toContain('custom-stack')
    expect(wrapper.attributes('style')).toContain('color: red')
  })
})