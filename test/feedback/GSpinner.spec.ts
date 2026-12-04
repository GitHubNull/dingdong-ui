import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import GSpinner from '../../src/components/ui/feedback/GSpinner.vue'
import source from '../../src/components/ui/feedback/GSpinner.vue?raw'
vi.mock('vue', async () => { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('vue') as typeof import('vue') })
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
it('lets CSS lengths size the entire circle instead of parsing rem as pixels', () => {
  const w = mount(GSpinner, { props: { size: '2rem', color: 'red', bgColor: 'black' } })
  expect(w.find('svg').attributes('width')).toBe('100%')
  expect(w.find('svg').attributes('height')).toBe('100%')
  expect((w.element as HTMLElement).style.width).toBe('2rem')
  expect(w.find('.g-spinner__circle').attributes('stroke')).toBe('red')
  expect(w.find('.g-spinner__circle-bg').attributes('stroke')).toBe('black')
  w.unmount()
})
it('gives dots a definite containing height and scales internal gaps with the graphic', () => {
  // happy-dom 不计算布局；此断言检查消费尺寸的 scoped CSS 规则，不冒充几何验收。
  expect(source).toMatch(/\.g-spinner__dots\s*\{[^}]*height:\s*100%/)
  expect(source).toMatch(/\.g-spinner__(?:dots|bars)[^{]*\{[^}]*gap:\s*[\d.]+%/)
})
it.each(['circle', 'dots', 'bars', 'pulse'] as const)('preserves %s, speed, customClass and status semantics', type => {
  const w = mount(GSpinner, { props: { type, speed: 'slow', customClass: 'custom' } })
  expect(w.classes()).toEqual(expect.arrayContaining([`g-spinner--${type}`, 'g-spinner--slow', 'custom']))
  expect(w.attributes('role')).toBe('status')
  expect((w.element as HTMLElement).style.width).toBe('32px')
  w.unmount()
})
