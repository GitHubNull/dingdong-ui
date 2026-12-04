import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import GToast from '../../src/components/ui/feedback/GToast.vue'
import { useToast } from '../../src/composables/useToast'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const wrappers: VueWrapper[] = []
afterEach(() => { useToast().clear(); wrappers.splice(0).forEach(w => w.unmount()); document.body.innerHTML = ''; vi.useRealTimers() })
it('shares the service and preserves title, type, duration, dismissibility and exposed methods', async () => {
  vi.useFakeTimers()
  const w = mount(GToast); wrappers.push(w)
  const api = useToast()
  api.success('message', { title: 'Title', duration: 0, dismissible: false }); await nextTick()
  expect(document.querySelector('.toast--success')?.textContent).toContain('Titlemessage')
  expect(document.querySelector('.toast__close')).toBeNull()
  w.vm.clear(); w.vm.warning('warn', { duration: 30 }); await nextTick()
  expect(document.querySelector('.toast--warning')).not.toBeNull()
  vi.advanceTimersByTime(30); await nextTick()
  expect(document.querySelector('.toast')).toBeNull()
  const id = w.vm.error('error', { duration: 0 }); await nextTick()
  w.vm.dismiss(id); await nextTick()
  expect(document.querySelector('.toast')).toBeNull()
  w.vm.info('info', { duration: 0 }); await nextTick()
  ;(document.querySelector('.toast__close') as HTMLElement).click(); await nextTick()
  expect(document.querySelector('.toast')).toBeNull()
})
it('does not let an old dismissed custom ID timer dismiss its replacement', async () => {
  vi.useFakeTimers()
  const w = mount(GToast); wrappers.push(w)
  w.vm.show({ id: 'same', message: 'old', duration: 100 })
  w.vm.dismiss('same')
  w.vm.show({ id: 'same', message: 'new', duration: 0 })
  vi.advanceTimersByTime(100); await nextTick()
  expect(document.querySelector('.toast__message')?.textContent).toBe('new')
})
it('cancels service timers when explicitly cleared without tying singleton lifetime to host unmount', () => {
  vi.useFakeTimers()
  const w = mount(GToast); wrappers.push(w)
  w.vm.info('message')
  w.vm.clear()
  expect(vi.getTimerCount()).toBe(0)
})
