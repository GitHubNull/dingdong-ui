// @vitest-environment happy-dom
import { mount, flushPromises } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import GValidation from '@/components/ui/form/GValidation.vue'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const global = { plugins: [i18n] }
describe('GValidation', () => {
  it('exposes a real value/updateValue/inputId slot and blurs only outside its whole region', async () => {
    let update!: (value: unknown) => void
    const w = mount(GValidation, { global, props: { label: 'Tags', required: true, modelValue: [] }, slots: {
      default: ({ value, updateValue, inputId }: any) => {
        update = updateValue
        return [h('input', { id: inputId, value: value?.join(',') }), h('button', 'inside')]
      }
    } })
    expect(w.get('input').attributes('id')).toBe(w.get('label').attributes('for'))
    expect(typeof update).toBe('function')
    update(['a'])
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['a']])
    await w.get('input').trigger('focusout', { relatedTarget: w.get('button').element })
    await flushPromises()
    expect(w.vm.hasError).toBe(false)
    await w.get('button').trigger('focusout')
    await flushPromises()
    expect(w.vm.hasError).toBe(true)
  })
  it('filters rule triggers, supports manual and discards async results after reset/new value', async () => {
    let finish!: (v: string) => void
    const blur = vi.fn(() => 'blur')
    const input = vi.fn((v: string) => v === 'old' ? new Promise<string>(r => { finish = r }) : true)
    const w = mount(GValidation, { global, props: { modelValue: 'old', rules: [
      { validator: input, trigger: 'input' }, { validator: blur, trigger: 'blur' }
    ] }, slots: { default: () => h('input') } })
    await w.get('input').trigger('input')
    await flushPromises()
    expect(input).toHaveBeenCalledTimes(1)
    expect(blur).not.toHaveBeenCalled()
    await w.setProps({ modelValue: 'new' })
    await w.get('input').trigger('input')
    await flushPromises()
    finish('stale')
    await flushPromises()
    expect(w.vm.hasError).toBe(false)
    await w.setProps({ modelValue: 'old', validateTrigger: 'manual' })
    const pending = w.vm.validate()
    w.vm.reset()
    finish('stale')
    await pending
    expect(w.vm.hasError).toBe(false)
    const calls = input.mock.calls.length
    await w.get('input').trigger('input')
    await w.get('input').trigger('focusout')
    expect(input).toHaveBeenCalledTimes(calls)
    expect(blur).not.toHaveBeenCalled()
  })
  it.each([undefined, null, '', [], 0, false])('enforces required prop and rule for %s', async value => {
    const valid = value === 0 || value === false
    for (const required of [{ required: true }, { rules: [{ required: true }] }]) {
      const w = mount(GValidation, { props: { modelValue: value, ...required }, global })
      expect(await w.vm.validate()).toBe(valid)
      expect(w.vm.hasError).toBe(!valid)
    }
  })
})
