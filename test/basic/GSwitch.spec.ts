import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GSwitch from '../../src/components/ui/basic/GSwitch.vue'
import source from '../../src/components/ui/basic/GSwitch.vue?raw'
import { densityCases } from './densityCases'

densityCases(GSwitch, 'g-switch', source, { modelValue: false })

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('GSwitch contract', () => {
  it('disables the native checkbox while loading and restores controlled checked state', async () => {
    const w = mount(GSwitch, { props: { modelValue: false, loading: true } })
    const input = w.get('input')
    expect(input.element.disabled).toBe(true)
    input.element.checked = true
    input.element.dispatchEvent(new Event('change', { bubbles: true }))
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(input.element.checked).toBe(false)
    await w.setProps({ loading: false })
    await input.setValue(true)
    expect(w.emitted('update:modelValue')).toEqual([[true]])
    expect(w.emitted('change')).toEqual([[true]])
    expect(input.element.checked).toBe(false)
    await w.setProps({ modelValue: true })
    expect(input.element.checked).toBe(true)
  })
  it('applies reactive custom colors without generated Tailwind classes', async () => {
    const w = mount(GSwitch, { props: { modelValue: true, checkedColor: '#ff0000', uncheckedColor: '#0000ff' } })
    expect((w.get('.g-switch').element as HTMLElement).style.backgroundColor).toBe('#ff0000')
    await w.setProps({ modelValue: false })
    expect((w.get('.g-switch').element as HTMLElement).style.backgroundColor).toBe('#0000ff')
    await w.setProps({ uncheckedColor: undefined })
    expect((w.get('.g-switch').element as HTMLElement).style.backgroundColor).toBe('')
    expect(w.get('.g-switch').classes()).toContain('bg-gray-300')
  })
})

describe('GSwitch side labels', () => {
  it('renders active side before the track and inactive side after, marking the current side', async () => {
    const w = mount(GSwitch, { props: { modelValue: true, activeText: '开', inactiveText: '关' } })
    const sides = w.findAll('.g-switch__side')
    expect(sides).toHaveLength(2)
    const track = w.get('.g-switch')
    expect(sides[0].text()).toBe('开')
    expect(sides[1].text()).toBe('关')
    expect(sides[0].element.compareDocumentPosition(track.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(track.element.compareDocumentPosition(sides[1].element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(sides[0].classes()).toContain('g-switch__side--current')
    expect(sides[1].classes()).not.toContain('g-switch__side--current')
    await w.setProps({ modelValue: false })
    expect(w.findAll('.g-switch__side')[0].classes()).not.toContain('g-switch__side--current')
    expect(w.findAll('.g-switch__side')[1].classes()).toContain('g-switch__side--current')
  })

  it('clicking a side switches to that state without emitting when already current', async () => {
    const w = mount(GSwitch, { props: { modelValue: false, activeText: '开', inactiveText: '关' } })
    await w.get('.g-switch__side--inactive').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    await w.get('.g-switch__side--active').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[true]])
    expect(w.emitted('change')).toEqual([[true]])
    await w.setProps({ modelValue: true })
    await w.get('.g-switch__side--inactive').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[true], [false]])
  })

  it('does not emit from side clicks while disabled or loading', async () => {
    const w = mount(GSwitch, { props: { modelValue: false, activeText: '开', inactiveText: '关', disabled: true } })
    await w.get('.g-switch__side--active').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    await w.setProps({ disabled: false, loading: true })
    await w.get('.g-switch__side--active').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('prefers the side icon over side text when both are provided', () => {
    const w = mount(GSwitch, {
      props: { modelValue: true, activeText: '开', activeIcon: 'fas fa-check-circle', inactiveIcon: 'fas fa-times' }
    })
    const sides = w.findAll('.g-switch__side')
    expect(sides).toHaveLength(2)
    expect(sides[0].find('.g-switch__side-icon').exists()).toBe(true)
    expect(sides[0].text()).not.toContain('开')
    expect(sides[1].find('.g-switch__side-icon').exists()).toBe(true)
  })

  it('keeps the controlled checkbox state untouched by side clicks', async () => {
    const w = mount(GSwitch, { props: { modelValue: false, activeText: '开', inactiveText: '关' } })
    await w.get('.g-switch__side--active').trigger('click')
    expect((w.get('input').element as HTMLInputElement).checked).toBe(false)
  })
})

describe('GSwitch thumb shape and colors', () => {
  it('keeps the disc round by default and switches to square on demand', async () => {
    const w = mount(GSwitch, { props: { modelValue: false } })
    expect(w.get('.g-switch__thumb').classes()).toContain('rounded-full')
    await w.setProps({ thumbShape: 'square' })
    expect(w.get('.g-switch__thumb').classes()).toContain('rounded-none')
    expect(w.get('.g-switch__thumb').classes()).not.toContain('rounded-full')
  })

  it('applies per-state thumb colors inline and reacts to state changes', async () => {
    const w = mount(GSwitch, {
      props: { modelValue: true, checkedThumbColor: '#00ff00', uncheckedThumbColor: '#ff00ff' }
    })
    expect((w.get('.g-switch__thumb').element as HTMLElement).style.backgroundColor).toBe('#00ff00')
    await w.setProps({ modelValue: false })
    expect((w.get('.g-switch__thumb').element as HTMLElement).style.backgroundColor).toBe('#ff00ff')
  })

  it('paints side labels with fixed per-side colors, overriding the highlight gray', () => {
    const w = mount(GSwitch, {
      props: { modelValue: false, activeText: '开', inactiveText: '关', activeColor: '#16a34a', inactiveColor: '#dc2626' }
    })
    expect((w.get('.g-switch__side--active').element as HTMLElement).style.color).toBe('#16a34a')
    expect((w.get('.g-switch__side--inactive').element as HTMLElement).style.color).toBe('#dc2626')
  })

  it('leaves side label color to the highlight classes when no fixed color is set', () => {
    const w = mount(GSwitch, { props: { modelValue: false, activeText: '开', inactiveText: '关' } })
    expect((w.get('.g-switch__side--active').element as HTMLElement).style.color).toBe('')
    expect((w.get('.g-switch__side--inactive').element as HTMLElement).style.color).toBe('')
  })
})

describe('GSwitch icon-as-thumb mode', () => {
  it('replaces the disc with the state icon and drops the white disc styling', async () => {
    const w = mount(GSwitch, {
      props: { modelValue: true, checkedThumbIcon: 'fas fa-unlock', uncheckedThumbIcon: 'fas fa-lock' }
    })
    const thumb = w.get('.g-switch__thumb')
    expect(thumb.find('.g-switch__thumb-icon').exists()).toBe(true)
    expect(thumb.classes()).toContain('bg-transparent')
    expect(thumb.classes()).not.toContain('bg-white')
    expect(thumb.classes()).not.toContain('rounded-full')
    await w.setProps({ modelValue: false })
    expect(w.get('.g-switch__thumb').find('.g-switch__thumb-icon').exists()).toBe(true)
  })

  it('takes precedence over the in-disc checkedIcon/uncheckedIcon', () => {
    const w = mount(GSwitch, {
      props: {
        modelValue: true,
        checkedThumbIcon: 'fas fa-unlock',
        checkedIcon: 'fas fa-check-circle'
      }
    })
    expect(w.find('.g-switch__thumb-icon').exists()).toBe(true)
    expect(w.find('.g-switch__icon').exists()).toBe(false)
  })

  it('uses the thumb color props as icon color instead of background in icon mode', () => {
    const w = mount(GSwitch, {
      props: { modelValue: true, checkedThumbIcon: 'fas fa-unlock', checkedThumbColor: '#123456' }
    })
    const el = w.get('.g-switch__thumb').element as HTMLElement
    expect(el.style.color).toBe('#123456')
    expect(el.style.backgroundColor).toBe('')
  })

  it('defaults the icon to white when checked and gray when unchecked for track contrast', async () => {
    const w = mount(GSwitch, {
      props: { modelValue: true, checkedThumbIcon: 'fas fa-unlock', uncheckedThumbIcon: 'fas fa-lock' }
    })
    expect(w.get('.g-switch__thumb').classes()).toContain('text-white')
    await w.setProps({ modelValue: false })
    expect(w.get('.g-switch__thumb').classes()).toContain('text-gray-600')
    expect(w.get('.g-switch__thumb').classes()).not.toContain('text-white')
  })

  it('adapts the default icon color to the luminance of a custom track color', async () => {
    const w = mount(GSwitch, {
      props: {
        modelValue: false,
        checkedThumbIcon: 'fas fa-unlock',
        uncheckedThumbIcon: 'fas fa-lock',
        uncheckedColor: '#475569'
      }
    })
    expect(w.get('.g-switch__thumb').classes()).toContain('text-white')
    await w.setProps({ modelValue: true, checkedColor: '#fef3c7' })
    expect(w.get('.g-switch__thumb').classes()).toContain('text-gray-600')
    await w.setProps({ checkedColor: 'rgb(71, 85, 105)' })
    expect(w.get('.g-switch__thumb').classes()).toContain('text-white')
  })

  it('lets an explicit thumb color win over the luminance-adaptive default', () => {
    const w = mount(GSwitch, {
      props: {
        modelValue: false,
        uncheckedThumbIcon: 'fas fa-lock',
        uncheckedColor: '#475569',
        uncheckedThumbColor: '#123456'
      }
    })
    const el = w.get('.g-switch__thumb').element as HTMLElement
    expect(el.style.color).toBe('#123456')
  })

  it('slides the icon thumb along Y in vertical orientation', async () => {
    const w = mount(GSwitch, {
      props: { modelValue: false, orientation: 'vertical', checkedThumbIcon: 'fas fa-unlock', uncheckedThumbIcon: 'fas fa-lock' }
    })
    expect(w.get('.g-switch__thumb').classes()).toContain('translate-y-0')
    await w.setProps({ modelValue: true })
    expect(w.get('.g-switch__thumb').classes()).toContain('translate-y-5')
  })
})

describe('GSwitch vertical orientation', () => {
  it('marks the wrapper vertical and swaps track geometry', () => {
    const w = mount(GSwitch, { props: { modelValue: false, orientation: 'vertical' } })
    expect(w.attributes('data-orientation')).toBe('vertical')
    expect(w.classes()).toContain('flex-col')
    expect(w.get('.g-switch').classes()).toContain('h-10')
    expect(w.get('.g-switch').classes()).toContain('w-5')
    expect(w.get('.g-switch__thumb').classes()).toContain('translate-y-0')
  })

  it('lays the track out as a column so the thumb rests at the top instead of the vertical center', () => {
    const w = mount(GSwitch, { props: { modelValue: false, orientation: 'vertical' } })
    expect(w.get('.g-switch').classes()).toContain('flex-col')
    const h = mount(GSwitch, { props: { modelValue: false } })
    expect(h.get('.g-switch').classes()).not.toContain('flex-col')
  })

  it('translates the thumb along Y when checked', async () => {
    const w = mount(GSwitch, { props: { modelValue: false, orientation: 'vertical', size: 'large' } })
    expect(w.get('.g-switch__thumb').classes()).toContain('translate-y-0')
    await w.setProps({ modelValue: true })
    expect(w.get('.g-switch__thumb').classes()).toContain('translate-y-6')
  })

  it('orders active side above the track and supports click-to-switch', async () => {
    const w = mount(GSwitch, {
      props: { modelValue: false, orientation: 'vertical', activeText: '开', inactiveText: '关' }
    })
    const active = w.get('.g-switch__side--active')
    const inactive = w.get('.g-switch__side--inactive')
    const track = w.get('.g-switch')
    expect(active.element.compareDocumentPosition(track.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(track.element.compareDocumentPosition(inactive.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await active.trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[true]])
  })
})
