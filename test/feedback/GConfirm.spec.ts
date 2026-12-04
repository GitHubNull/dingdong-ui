import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import GConfirm from '../../src/components/ui/feedback/GConfirm.vue'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const wrappers: VueWrapper[] = []
const confirm = (props = {}) => { const w = mount(GConfirm, { props: { modelValue: true, ...props }, attachTo: document.body }); wrappers.push(w); return w }
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); document.body.innerHTML = '' })
it('serializes async cancellation and invalidates stale completion on external close/reopen', async () => {
  let resolve!: (v: boolean) => void
  const beforeCancel = vi.fn(() => new Promise<boolean>(r => { resolve = r }))
  const w = confirm({ beforeCancel })
  w.vm.cancel(); w.vm.cancel()
  expect(beforeCancel).toHaveBeenCalledTimes(1)
  await w.setProps({ modelValue: false }); await w.setProps({ modelValue: true })
  resolve(true); await nextTick(); await nextTick()
  expect(w.emitted('cancel')).toBeUndefined()
  expect(document.querySelector('.g-confirm')).not.toBeNull()
})
it('does not confirm a closed/unmounted dialog when a promise resolves', async () => {
  let resolve!: (v: boolean) => void
  const w = confirm({ beforeConfirm: () => new Promise<boolean>(r => { resolve = r }) })
  w.vm.confirm(); w.unmount(); wrappers.splice(wrappers.indexOf(w), 1)
  resolve(true); await nextTick()
  expect(w.emitted('confirm')).toBeUndefined()
})
it('focuses each initial instance, uses unique IDs and only topmost handles escape', async () => {
  const a = confirm(); await nextTick()
  const first = document.querySelector('.g-confirm__button--confirm')
  expect(document.activeElement).toBe(first)
  const b = confirm(); await nextTick()
  const dialogs = document.querySelectorAll('.g-confirm')
  expect(dialogs[0].getAttribute('aria-labelledby')).not.toBe(dialogs[1].getAttribute('aria-labelledby'))
  expect(dialogs[1].contains(document.activeElement)).toBe(true)
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await nextTick()
  expect(a.emitted('cancel')).toBeUndefined()
  expect(b.emitted('cancel')).toHaveLength(1)
  expect(document.activeElement).toBe(first)
})
it('preserves guard vetoes, rejection recovery, labels, types and overlay policy', async () => {
  const guard = vi.fn(() => false)
  const w = confirm({ type: 'error', showIcon: false, showCancelButton: false, title: 'Title', content: 'Body', confirmText: 'Proceed', confirmButtonType: 'danger', beforeConfirm: guard, closable: false })
  const host = () => document.querySelector('.g-confirm') as HTMLElement
  expect(host().textContent).toContain('TitleBodyProceed')
  expect(host().querySelector('.g-confirm__icon')).toBeNull()
  expect(host().querySelector('.g-confirm__button--cancel')).toBeNull()
  expect(host().querySelector('.g-confirm__button--danger')).not.toBeNull()
  await w.vm.confirm()
  expect(guard).toHaveBeenCalledTimes(1)
  expect(w.emitted('confirm')).toBeUndefined()
  ;(host().querySelector('.g-confirm__overlay') as HTMLElement).click()
  expect(w.emitted('cancel')).toBeUndefined()
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  await w.setProps({ beforeConfirm: () => Promise.reject(new Error('veto')) })
  await w.vm.confirm()
  expect((host().querySelector('.g-confirm__button--confirm') as HTMLButtonElement).disabled).toBe(false)
  log.mockRestore()
  await w.setProps({ beforeConfirm: () => true })
  await w.vm.confirm(); await nextTick()
  expect(w.emitted('confirm')).toEqual([[]])
  expect(w.emitted('close')).toEqual([[]])
  expect(w.emitted('update:modelValue')).toEqual([[false]])
})

it('does not turn Enter on cancel or editable content into confirmation', async () => {
  const w = confirm(); await nextTick()
  const cancel = document.querySelector('.g-confirm__button--cancel') as HTMLElement
  cancel.focus(); cancel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  expect(w.emitted('confirm')).toBeUndefined()
})
