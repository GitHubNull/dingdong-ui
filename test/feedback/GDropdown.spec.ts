import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import GDropdown from '../../src/components/ui/feedback/GDropdown.vue'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
const wrappers: VueWrapper[] = []
const dropdown = (props = {}) => { const w = mount(GDropdown, { props, slots: { trigger: '<button>open</button>', default: 'menu' } }); wrappers.push(w); return w }
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); vi.useRealTimers() })
it('emits only actual visibility changes and cancels stale hover closes', async () => {
  vi.useFakeTimers()
  const w = dropdown({ trigger: 'hover' })
  document.dispatchEvent(new MouseEvent('click'))
  expect(w.emitted('visible-change')).toBeUndefined()
  await w.find('.g-dropdown__trigger').trigger('mouseenter')
  await w.find('.g-dropdown__trigger').trigger('mouseenter')
  expect(w.emitted('visible-change')).toEqual([[true]])
  await w.find('.g-dropdown__trigger').trigger('mouseleave')
  await w.find('.g-dropdown__trigger').trigger('mouseenter')
  vi.advanceTimersByTime(200); await w.vm.$nextTick()
  expect(w.find('.g-dropdown__menu').exists()).toBe(true)
  await w.setProps({ disabled: true })
  expect(w.find('.g-dropdown__menu').exists()).toBe(false)
  expect(w.emitted('visible-change')).toEqual([[true], [false]])
})
it('renders the declared arrow and resolves numeric offsets without Tailwind interpolation', async () => {
  const w = dropdown({ offset: 7 })
  await w.find('.g-dropdown__trigger').trigger('click')
  expect(w.find('.g-dropdown__arrow').exists()).toBe(true)
  expect((w.find('.g-dropdown__menu').element as HTMLElement).style.marginTop).toBe('28px')
  await w.setProps({ placement: 'top-end', offset: 0, arrow: false })
  expect(w.find('.g-dropdown__arrow').exists()).toBe(false)
  expect((w.find('.g-dropdown__menu').element as HTMLElement).style.marginBottom).toBe('0px')
})
it('exposes close() to programmatically dismiss an open menu', async () => {
  const w = dropdown({ trigger: 'click' })
  await w.find('.g-dropdown__trigger').trigger('click')
  expect(w.find('.g-dropdown__menu').exists()).toBe(true)
  ;(w.vm as unknown as { close: () => void }).close()
  await w.vm.$nextTick()
  expect(w.find('.g-dropdown__menu').exists()).toBe(false)
  expect(w.emitted('visible-change')).toEqual([[true], [false]])
})
