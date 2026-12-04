import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import GMessage from '../../src/components/ui/feedback/GMessage.vue'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const wrappers: VueWrapper[] = []
const message = (props = {}) => { vi.useFakeTimers(); const w = mount(GMessage, { props }); wrappers.push(w); return w }
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); document.body.innerHTML = ''; vi.useRealTimers() })
it('clears timers and invokes onClose once for overflow, clear and manual close', async () => {
  const w = message({ maxCount: 1 }); const onClose = vi.fn()
  const baselineTimers = vi.getTimerCount() // 首个挂载携带 Vue devtools 的一次性计时器
  w.vm.success('first', { onClose })
  const second = w.vm.info('second', { onClose })
  expect(onClose).toHaveBeenCalledTimes(1)
  expect(vi.getTimerCount()).toBe(baselineTimers + 1)
  w.vm.close(second); w.vm.close(second)
  expect(onClose).toHaveBeenCalledTimes(2)
  expect(vi.getTimerCount()).toBe(baselineTimers)
  w.vm.warning('third', { onClose }); w.vm.clear()
  expect(onClose).toHaveBeenCalledTimes(3)
  expect(vi.getTimerCount()).toBe(baselineTimers)
  await nextTick()
  expect(document.querySelector('.g-message')).toBeNull()
})
it('disposes message timers without callbacks after host unmount', () => {
  const w = message(); const onClose = vi.fn()
  w.vm.error('message', { onClose })
  w.unmount(); wrappers.splice(wrappers.indexOf(w), 1)
  expect(vi.getTimerCount()).toBe(0)
  vi.runAllTimers(); expect(onClose).not.toHaveBeenCalled()
})
it('uses true centered placement and reacts to maxCount and exact offset', async () => {
  const w = message({ placement: 'center', offset: 0 })
  w.vm.success('a', { duration: 0 }); w.vm.info('b', { duration: 0 }); await nextTick()
  const host = document.querySelector('.g-message-container') as HTMLElement
  expect(host.style.transform).toBe('translate(-50%, -50%)')
  await w.setProps({ placement: 'top' })
  expect(host.style.top).toBe('0px')
  await w.setProps({ maxCount: 1 })
  expect(document.querySelectorAll('.g-message')).toHaveLength(1)
  expect(host.textContent).toContain('b')
})
