import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import GLoading from '../../src/components/ui/feedback/GLoading.vue'
import GSpinner from '../../src/components/ui/feedback/GSpinner.vue'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const wrappers: VueWrapper[] = []
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); document.body.style.overflow = '' })
it('honors explicit zero spinnerSize instead of silently using size fallback', () => {
  const w = mount(GLoading, { props: { spinnerSize: 0, size: 'large' } }); wrappers.push(w)
  expect(w.findComponent(GSpinner).props('size')).toBe(0)
})
it('holds the scroll lock only while a locked overlay is visible', async () => {
  document.body.style.overflow = 'auto'
  const w = mount(GLoading, { props: { lock: true } }); wrappers.push(w)
  expect(document.body.style.overflow).toBe('hidden')
  w.vm.hide(); await nextTick()
  expect(document.body.style.overflow).toBe('auto')
  w.vm.show(); await nextTick()
  expect(document.body.style.overflow).toBe('hidden')
  await w.setProps({ overlay: false })
  expect(document.body.style.overflow).toBe('auto')
})
it('preserves size, classes, text, slot, spinner options and expose events', async () => {
  const w = mount(GLoading, { props: { modelValue: false, customClass: 'custom', size: 'small', text: 'Wait', spinnerType: 'bars', spinnerColor: 'red' }, slots: { default: 'extra' } }); wrappers.push(w)
  w.vm.show(); await nextTick()
  expect(w.find('.g-loading').classes()).toContain('custom')
  expect(w.find('.g-loading').classes()).toContain('g-loading--small')
  expect(w.text()).toContain('Waitextra')
  expect(w.findComponent(GSpinner).props()).toMatchObject({ size: 24, type: 'bars', color: 'red' })
  w.vm.hide(); await nextTick()
  expect(w.emitted('update:modelValue')).toEqual([[true], [false]])
})
