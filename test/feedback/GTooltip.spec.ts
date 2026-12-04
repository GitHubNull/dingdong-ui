import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import GTooltip from '../../src/components/ui/feedback/GTooltip.vue'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
const wrappers: VueWrapper[] = []
const tooltip = (props = {}) => { vi.useFakeTimers(); const w = mount(GTooltip, { props, attachTo: document.body, slots: { default: '<button>trigger</button>' } }); wrappers.push(w); return w }
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); document.body.innerHTML = ''; vi.useRealTimers() })
it('honors click rather than hover, closes outside and disables pending shows', async () => {
  const w = tooltip({ trigger: 'click', content: 'tip' })
  await w.trigger('mouseenter'); vi.advanceTimersByTime(100); await nextTick()
  expect(document.querySelector('.g-tooltip__popup')).toBeNull()
  await w.trigger('click'); vi.advanceTimersByTime(100); await nextTick()
  expect(document.querySelector('.g-tooltip__popup')?.textContent).toContain('tip')
  document.body.click(); await nextTick()
  expect(document.querySelector('.g-tooltip__popup')).toBeNull()
  await w.trigger('click'); await w.setProps({ disabled: true }); vi.advanceTimersByTime(200); await nextTick()
  expect(document.querySelector('.g-tooltip__popup')).toBeNull()
})
it('clears every pending timer on unmount', async () => {
  const w = tooltip()
  await w.trigger('mouseenter'); await w.trigger('mouseenter')
  w.unmount(); wrappers.splice(wrappers.indexOf(w), 1)
  expect(vi.getTimerCount()).toBe(0)
})
it('updates placement on resize and puts the arrow on the facing edge', async () => {
  const w = tooltip({ placement: 'bottom', delay: 0, width: 0 })
  vi.spyOn(w.element, 'getBoundingClientRect').mockReturnValue({ top: 20, left: 30, right: 130, bottom: 40, width: 100, height: 20 } as DOMRect)
  await w.trigger('mouseenter'); vi.runOnlyPendingTimers(); await nextTick(); await nextTick()
  const popup = document.querySelector('.g-tooltip__popup') as HTMLElement
  expect(popup.style.top).toBe('48px')
  expect(popup.style.width).toBe('0px')
  await w.setProps({ placement: 'right' })
  window.dispatchEvent(new Event('resize')); await nextTick()
  expect(popup.style.left).toBe('138px')
  expect(popup.getAttribute('data-placement')).toBe('right')
})
