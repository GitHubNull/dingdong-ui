// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GFieldset from '@/components/ui/form/GFieldset.vue'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
describe('GFieldset', () => {
  it('renders errorMessage instead of help and restores help when error is cleared', async () => {
    const w = mount(GFieldset, { props: { legend: 'Legend', description: 'Description', help: 'Help', error: true, errorMessage: 'Invalid' }, slots: { default: '<input />' } })
    expect(w.get('.g-fieldset__error').text()).toBe('Invalid')
    expect(w.find('.g-fieldset__help').exists()).toBe(false)
    await w.setProps({ error: false })
    expect(w.find('.g-fieldset__error').exists()).toBe(false)
    expect(w.get('.g-fieldset__help').text()).toBe('Help')
    expect(w.get('legend').text()).toBe('Legend')
    expect(w.get('.g-fieldset__description').text()).toBe('Description')
  })
})
