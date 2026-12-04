import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GSelect from '../../src/components/ui/basic/GSelect.vue'
import source from '../../src/components/ui/basic/GSelect.vue?raw'
import { densityCases } from './densityCases'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const options = [{ label: 'Zero', value: 0 }, { label: 'One', value: 1 }, { label: 'Locked', value: 2, disabled: true }]

densityCases(GSelect, 'g-select', source, { options })

describe('GSelect contract', () => {
  it('preserves numeric option values, rejects disabled options, and stays controlled', async () => {
    const w = mount(GSelect, { props: { modelValue: 0, options, placeholder: 'Choose' } })
    const input = w.get('select')
    await input.setValue('1')
    expect(w.emitted('update:modelValue')).toEqual([[1]])
    expect(w.emitted('change')).toEqual([[1]])
    expect(input.element.value).toBe('0')
    await w.setProps({ modelValue: 1 })
    expect(input.element.value).toBe('1')
    await input.setValue('2')
    expect(w.emitted('change')).toHaveLength(1)
    expect(input.element.value).toBe('1')
  })
  it('blocks disabled changes and restores the controlled selection', () => {
    const w = mount(GSelect, { props: { modelValue: 0, options, disabled: true } })
    const input = w.get('select').element
    input.selectedIndex = 1
    input.dispatchEvent(new Event('change', { bubbles: true }))
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(input.value).toBe('0')
  })
})
