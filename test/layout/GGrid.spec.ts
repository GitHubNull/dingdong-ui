// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GGrid from '@/components/ui/layout/GGrid.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountGrid(props: Record<string, unknown> = {}) {
  return mount(GGrid, {
    props,
    slots: { default: '<div>cell</div>' }
  })
}

function readStyleVar(wrapper: ReturnType<typeof mount>, name: string): string {
  const style = wrapper.attributes('style') ?? ''
  const match = style.match(new RegExp(`${name}:\\s*([^;]+)`))
  return match?.[1]?.trim() ?? ''
}

describe('GGrid', () => {
  it('renders a fixed column count through a css variable', () => {
    const wrapper = mountGrid({ cols: 3 })

    expect(wrapper.classes()).toContain('g-grid')
    expect(readStyleVar(wrapper, '--g-grid-cols-base')).toBe('3')
    expect(wrapper.classes()).not.toContain('g-grid--auto')
  })

  it('defaults to one column', () => {
    expect(readStyleVar(mountGrid(), '--g-grid-cols-base')).toBe('1')
  })

  it('accepts the full valid column range', () => {
    expect(readStyleVar(mountGrid({ cols: 1 }), '--g-grid-cols-base')).toBe('1')
    expect(readStyleVar(mountGrid({ cols: 12 }), '--g-grid-cols-base')).toBe('12')
  })

  it('sets only the breakpoint variables that are present', () => {
    const wrapper = mountGrid({ cols: { base: 1, md: 2, xl: 3 } })

    expect(readStyleVar(wrapper, '--g-grid-cols-base')).toBe('1')
    expect(readStyleVar(wrapper, '--g-grid-cols-md')).toBe('2')
    expect(readStyleVar(wrapper, '--g-grid-cols-xl')).toBe('3')
    expect(readStyleVar(wrapper, '--g-grid-cols-sm')).toBe('')
    expect(readStyleVar(wrapper, '--g-grid-cols-lg')).toBe('')
    expect(readStyleVar(wrapper, '--g-grid-cols-2xl')).toBe('')
  })

  it('fills a missing base breakpoint with one column', () => {
    const wrapper = mountGrid({ cols: { md: 2 } })

    expect(readStyleVar(wrapper, '--g-grid-cols-base')).toBe('1')
    expect(readStyleVar(wrapper, '--g-grid-cols-md')).toBe('2')
  })

  it('falls back to one column for invalid numeric values', () => {
    for (const cols of [0, 13, 2.5]) {
      expect(readStyleVar(mountGrid({ cols }), '--g-grid-cols-base')).toBe('1')
    }
  })

  it('drops invalid breakpoint entries', () => {
    const wrapper = mountGrid({ cols: { base: 1, md: 0, lg: 13, xl: 2.5 } })

    expect(readStyleVar(wrapper, '--g-grid-cols-base')).toBe('1')
    expect(readStyleVar(wrapper, '--g-grid-cols-md')).toBe('')
    expect(readStyleVar(wrapper, '--g-grid-cols-lg')).toBe('')
    expect(readStyleVar(wrapper, '--g-grid-cols-xl')).toBe('')
  })

  it('uses auto-fit when minItem is set and ignores column variables', () => {
    const wrapper = mountGrid({ cols: 3, minItem: '18rem' })

    expect(wrapper.classes()).toContain('g-grid--auto')
    expect(readStyleVar(wrapper, '--g-grid-min-item')).toBe('18rem')
    expect(readStyleVar(wrapper, '--g-grid-cols-base')).toBe('')
  })

  it('validates minItem and keeps valid css lengths', () => {
    expect(readStyleVar(mountGrid({ minItem: 'banana' }), '--g-grid-min-item')).toBe('16rem')
    expect(readStyleVar(mountGrid({ minItem: '30vw' }), '--g-grid-min-item')).toBe('30vw')
  })

  it('maps gap and align values to static classes', () => {
    const wrapper = mountGrid({ gap: 'lg', align: 'center' })

    expect(wrapper.classes()).toContain('g-grid--gap-lg')
    expect(wrapper.classes()).toContain('g-grid--align-center')
  })

  it('supports a custom root and class/style fallthrough', () => {
    const wrapper = mount(GGrid, {
      props: { as: 'section', cols: 2 },
      attrs: { class: 'custom-grid', style: 'color: red;' }
    })

    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.classes()).toContain('g-grid')
    expect(wrapper.classes()).toContain('custom-grid')
    expect(wrapper.attributes('style')).toContain('color: red')
  })
})