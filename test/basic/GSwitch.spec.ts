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
