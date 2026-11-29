// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GPageLayout from '@/components/ui/layout/GPageLayout.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountPage(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  return mount(GPageLayout, { props, slots })
}

function readStyleVar(wrapper: ReturnType<typeof mount>, name: string): string {
  const style = wrapper.attributes('style') ?? ''
  const match = style.match(new RegExp(`${name}:\\s*([^;]+)`))
  return match?.[1]?.trim() ?? ''
}

const fullSlots = {
  header: '<div data-test="header">H</div>',
  aside: '<div data-test="aside">A</div>',
  footer: '<div data-test="footer">F</div>',
  default: '<div data-test="main">M</div>'
}

describe('GPageLayout', () => {
  it('renders header, aside, main and footer slots with semantic elements', () => {
    const wrapper = mountPage({}, fullSlots)

    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.find('aside').exists()).toBe(true)
    expect(wrapper.find('main').exists()).toBe(true)
    expect(wrapper.find('footer').exists()).toBe(true)
    expect(wrapper.find('main [data-test="main"]').exists()).toBe(true)

    const middle = wrapper.find('.g-page-layout__middle').element
    expect(Array.from(middle.children).map((child) => child.tagName)).toEqual(['ASIDE', 'MAIN'])
  })

  it('does not render empty optional elements when slots are absent', () => {
    const wrapper = mountPage({}, { default: '<div>Main</div>' })

    expect(wrapper.find('header').exists()).toBe(false)
    expect(wrapper.find('aside').exists()).toBe(false)
    expect(wrapper.find('footer').exists()).toBe(false)
    expect(wrapper.find('main').text()).toBe('Main')
  })

  it('keeps aside before main in the DOM and marks the right position', () => {
    const wrapper = mountPage(
      { asidePosition: 'right' },
      { aside: '<div>A</div>', default: '<div>M</div>' }
    )

    expect(wrapper.classes()).toContain('g-page-layout--aside-right')

    const middle = wrapper.find('.g-page-layout__middle').element
    expect(middle.children[0].tagName).toBe('ASIDE')
    expect(middle.children[1].tagName).toBe('MAIN')
  })

  it('defaults to a left aside', () => {
    expect(mountPage().classes()).toContain('g-page-layout--aside-left')
  })

  it('applies a valid aside width and falls back for invalid lengths', () => {
    expect(readStyleVar(mountPage({ asideWidth: '320px' }), '--g-page-layout-aside-width')).toBe('320px')
    expect(readStyleVar(mountPage({ asideWidth: '30%' }), '--g-page-layout-aside-width')).toBe('30%')

    for (const value of ['calc(100% - 1rem)', 'min(100%, 20rem)', 'var(--x)', '-1px', '240px; color: red']) {
      expect(readStyleVar(mountPage({ asideWidth: value }), '--g-page-layout-aside-width')).toBe('240px')
    }
  })

  it('maps stackBelow to the documented stack class', () => {
    expect(mountPage().classes()).toContain('g-page-layout--stack-md')
    expect(mountPage({ stackBelow: 'sm' }).classes()).toContain('g-page-layout--stack-sm')
    expect(mountPage({ stackBelow: 'lg' }).classes()).toContain('g-page-layout--stack-lg')
  })

  it('adds no stack class when stackBelow is never', () => {
    const classes = mountPage({ stackBelow: 'never' }).classes()

    expect(classes.some((className) => className.startsWith('g-page-layout--stack-'))).toBe(false)
  })

  it('keeps class and style fallthrough', () => {
    const wrapper = mount(GPageLayout, {
      attrs: { class: 'custom-page', style: 'color: red;' },
      slots: { default: '<div>M</div>' }
    })

    expect(wrapper.classes()).toContain('g-page-layout')
    expect(wrapper.classes()).toContain('custom-page')
    expect(wrapper.attributes('style')).toContain('color: red')
  })
})