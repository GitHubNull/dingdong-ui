// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GSimpleColorPicker from '@/components/ui/form/GSimpleColorPicker.vue'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
describe('GSimpleColorPicker', () => {
  it('uses non-submitting buttons and closes without change when dynamically disabled', async () => {
    const w = mount(GSimpleColorPicker, { global: { plugins: [i18n] }, props: { modelValue: '#ff4444' } })
    expect(w.get('.color-trigger').attributes('type')).toBe('button')
    await w.get('.color-trigger').trigger('click')
    expect(w.findAll('button').every(button => button.attributes('type') === 'button')).toBe(true)
    await w.setProps({ disabled: true })
    expect(w.find('.color-dropdown').exists()).toBe(false)
    expect(w.emitted('change')).toBeUndefined()
    w.unmount()
  })
})
