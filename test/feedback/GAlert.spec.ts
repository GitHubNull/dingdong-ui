import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import GAlert from '../../src/components/ui/feedback/GAlert.vue'
import { DdCheckCircle } from '@/components/ui/icon/ddCompatIcons'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const wrappers: VueWrapper[] = []
afterEach(() => wrappers.splice(0).forEach(w => w.unmount()))
it('renders closeText or the configured closeIcon and emits close exactly once', async () => {
  const w = mount(GAlert, { props: { closable: true, closeText: 'Dismiss' } }); wrappers.push(w)
  expect(w.find('.g-alert__close').text()).toBe('Dismiss')
  await w.setProps({ closeText: undefined, closeIcon: 'fas fa-check-circle' })
  expect(w.findComponent(DdCheckCircle).exists()).toBe(true)
  await w.find('.g-alert__close').trigger('click')
  expect(w.emitted('close')).toEqual([[]])
  expect(w.emitted('update:modelValue')).toEqual([[false]])
  expect(w.find('.g-alert').exists()).toBe(false)
  await w.setProps({ modelValue: false }); await w.setProps({ modelValue: true })
  expect(w.find('.g-alert').exists()).toBe(true)
})
it('preserves type, slots, center/banner, icon and accessibility semantics', async () => {
  const w = mount(GAlert, { props: { type: 'error', title: 'Title', description: 'Fallback', center: true, banner: true, showIcon: false }, slots: { default: 'Body', action: '<button>Action</button>' } }); wrappers.push(w)
  expect(w.find('.g-alert').attributes('aria-live')).toBe('assertive')
  expect(w.find('.g-alert').classes()).toEqual(expect.arrayContaining(['g-alert--error', 'g-alert--center', 'g-alert--banner']))
  expect(w.find('.g-alert__icon').exists()).toBe(false)
  expect(w.text()).toContain('TitleBodyAction')
  await w.setProps({ type: 'info' })
  expect(w.find('.g-alert').attributes('aria-live')).toBe('polite')
})
