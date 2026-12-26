// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import { i18n } from '@/i18n'
import GModeDial from '@/components/ui/feedback/GModeDial.vue'
import type { ModeDialItem } from '@/components/ui/types'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const items: ModeDialItem[] = [
  { key: 'auto', label: 'AUTO' },
  { key: 'p', label: 'P' },
  { key: 'tv', label: 'TV' },
  { key: 'av', label: 'AV' },
  { key: 'm', label: 'M' },
  { key: 'b', label: 'B' }
]

function mountDial(props: Record<string, unknown> = {}) {
  return mount(GModeDial, {
    props: { items, ...props },
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('GModeDial static mode', () => {
  it('renders one button per item around the disc', () => {
    const w = mountDial()
    const buttons = w.findAll('.g-mode-dial__item')
    expect(buttons.length).toBe(items.length)
    expect(buttons.map(b => b.attributes('data-key'))).toEqual(items.map(i => i.key))
  })

  it('selects an item on click and emits both events', async () => {
    const w = mountDial({ modelValue: 'auto' })
    await w.findAll('.g-mode-dial__item')[2].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['tv']])
    expect(w.emitted('select')).toEqual([['tv']])
  })

  it('does not re-emit when clicking the already selected item', async () => {
    const w = mountDial({ modelValue: 'p' })
    await w.findAll('.g-mode-dial__item')[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('marks the selected item with aria-pressed and the sector class', () => {
    const w = mountDial({ modelValue: 'av' })
    const buttons = w.findAll('.g-mode-dial__item')
    expect(buttons[3].attributes('aria-pressed')).toBe('true')
    expect(buttons[0].attributes('aria-pressed')).toBe('false')
    expect(w.findAll('.g-mode-dial__sector--selected').length).toBe(1)
  })

  it('disables individual items and the whole dial', () => {
    const disabledItems = items.map((item, index) => ({ ...item, disabled: index === 0 }))
    const w = mount(GModeDial, {
      props: { items: disabledItems, disabled: false },
      global: { plugins: [i18n] }
    })
    expect(w.findAll('.g-mode-dial__item')[0].attributes('disabled')).toBeDefined()
    const wd = mountDial({ disabled: true })
    expect(wd.find('.g-mode-dial--disabled').exists()).toBe(true)
    expect(wd.get('.g-mode-dial__center').attributes('disabled')).toBeDefined()
  })

  it('moves focus between item buttons with arrow keys', async () => {
    const w = mountDial()
    const root = w.get('.g-mode-dial')
    await root.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement?.getAttribute('data-key')).toBe('auto')
    await root.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement?.getAttribute('data-key')).toBe('p')
    await root.trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement?.getAttribute('data-key')).toBe('auto')
  })

  it('emits center-click from the center button', async () => {
    const w = mountDial()
    await w.get('.g-mode-dial__center').trigger('click')
    expect(w.emitted('center-click')).toHaveLength(1)
  })
})

describe('GModeDial rotatable mode', () => {
  it('aligns the selected item to the top marker on mount', () => {
    const w = mountDial({ rotatable: true, modelValue: 'tv' })
    const disc = w.get('.g-mode-dial__disc')
    expect(disc.attributes('style')).toContain('rotate(-120deg)')
  })

  it('rotates and commits with arrow keys', async () => {
    const w = mountDial({ rotatable: true, modelValue: 'auto' })
    await w.get('.g-mode-dial').trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted('update:modelValue')).toEqual([['p']])
    const disc = w.get('.g-mode-dial__disc')
    expect(disc.attributes('style')).toContain('rotate(-60deg)')
  })

  it('rotates backwards with ArrowLeft', async () => {
    const w = mountDial({ rotatable: true, modelValue: 'auto' })
    await w.get('.g-mode-dial').trigger('keydown', { key: 'ArrowLeft' })
    expect(w.emitted('update:modelValue')).toEqual([['b']])
  })

  it('rotates one sector per wheel tick and prevents page scroll', async () => {
    const w = mountDial({ rotatable: true, modelValue: 'auto' })
    const disc = w.get('.g-mode-dial__disc')
    const event = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true })
    disc.element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(w.emitted('update:modelValue')).toEqual([['p']])
  })

  it('snaps to the nearest enabled sector and skips disabled ones', async () => {
    const disabledItems = items.map((item, index) => ({ ...item, disabled: index === 1 }))
    const w = mount(GModeDial, {
      props: { items: disabledItems, rotatable: true, modelValue: 'auto' },
      global: { plugins: [i18n] }
    })
    await w.get('.g-mode-dial').trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted('update:modelValue')).toEqual([['tv']])
  })

  it('clicking an item in rotatable mode settles the disc onto it', async () => {
    const w = mountDial({ rotatable: true, modelValue: 'auto' })
    await w.findAll('.g-mode-dial__item')[4].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['m']])
    expect(w.get('.g-mode-dial__disc').attributes('style')).toContain('rotate(-240deg)')
  })

  it('follows an external modelValue change', async () => {
    const w = mountDial({ rotatable: true, modelValue: 'auto' })
    await w.setProps({ modelValue: 'b' })
    expect(w.get('.g-mode-dial__disc').attributes('style')).toContain('rotate(-300deg)')
  })

  it('ignores wheel and arrow keys when disabled', async () => {
    const w = mountDial({ rotatable: true, modelValue: 'auto', disabled: true })
    const disc = w.get('.g-mode-dial__disc')
    disc.element.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }))
    await w.get('.g-mode-dial').trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('exposes the aria label from i18n', () => {
    const w = mountDial()
    expect(w.get('.g-mode-dial').attributes('aria-label')).toBe('模式拨盘')
  })
})
