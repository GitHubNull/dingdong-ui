import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import GDropdownItem from '../../src/components/ui/feedback/GDropdownItem.vue'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
it('preserves icon, shortcut, divider, danger and slot while disabling activation', async () => {
  const w = mount(GDropdownItem, { props: { icon: 'fas fa-trash', shortcut: 'Ctrl+D', divided: true, danger: true }, slots: { default: 'Delete' } })
  expect(w.find('.g-dropdown-item__icon').exists()).toBe(true)
  expect(w.find('.g-dropdown-item__shortcut').text()).toBe('Ctrl+D')
  expect(w.find('.g-dropdown-item__content').text()).toBe('Delete')
  expect(w.classes()).toContain('border-t')
  expect(w.classes()).toContain('text-danger-600')
  await w.trigger('click')
  expect(w.emitted('click')).toHaveLength(1)
  await w.setProps({ disabled: true })
  await w.trigger('click')
  expect(w.emitted('click')).toHaveLength(1)
  expect(w.classes()).toContain('text-gray-400')
  await w.setProps({ disabled: false, icon: 'unknown-icon', shortcut: undefined, danger: false, divided: false })
  expect(w.find('.g-dropdown-item__icon').exists()).toBe(false)
  expect(w.find('.g-dropdown-item__shortcut').exists()).toBe(false)
  expect(w.classes()).toContain('text-gray-700')
  w.unmount()
})
