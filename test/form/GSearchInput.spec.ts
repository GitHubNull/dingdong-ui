// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GSearchInput from '@/components/ui/form/GSearchInput.vue'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const global = { plugins: [i18n] }
afterEach(() => { vi.useRealTimers() })
describe('GSearchInput', () => {
  it('uses controlled options without mutating props or looping updates', async () => {
    const options = Object.freeze({ regex: true, caseSensitive: false, wholeWord: false })
    const w = mount(GSearchInput, { global, props: { modelValue: 'q', searchOptions: options } })
    await w.get('button[aria-expanded]').trigger('click')
    expect((w.get('input[type=checkbox]').element as HTMLInputElement).checked).toBe(true)
    await w.get('input[type=checkbox]').setValue(false)
    const next = { ...options, regex: false }
    expect(w.emitted('update:searchOptions')?.[0]).toEqual([next])
    expect((w.get('input[type=checkbox]').element as HTMLInputElement).checked).toBe(true)
    await w.setProps({ searchOptions: next })
    expect((w.get('input[type=checkbox]').element as HTMLInputElement).checked).toBe(false)
    expect(w.emitted('update:searchOptions')).toHaveLength(1)
    expect(w.emitted('search')).toHaveLength(1)
  })
  it.each(['disabled', 'readonly'] as const)('does not change values or options while %s', async flag => {
    vi.useFakeTimers()
    const w = mount(GSearchInput, { global, props: { modelValue: 'q', [flag]: true } })
    await w.get('input').trigger('keyup', { key: 'Escape' })
    await w.get('button[aria-expanded]').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.find('.g-search-input__settings').exists()).toBe(false)
  })
  it.each(['clear', 'enter', 'options', 'unmount'])('cancels old debounce after %s', async action => {
    vi.useFakeTimers()
    const w = mount(GSearchInput, { global, props: { modelValue: 'current' } })
    await w.get('input[type=text]').setValue('old')
    if (action === 'clear') await w.get('input').trigger('keyup', { key: 'Escape' })
    if (action === 'enter') await w.get('input').trigger('keyup', { key: 'Enter' })
    if (action === 'options') {
      await w.get('button[aria-expanded]').trigger('click')
      await w.get('input[type=checkbox]').setValue(true)
    }
    if (action === 'unmount') { w.unmount(); expect(vi.getTimerCount()).toBe(0) }
    const count = w.emitted('search')?.length || 0
    vi.runAllTimers()
    expect(w.emitted('search')?.length || 0).toBe(count)
  })
})
