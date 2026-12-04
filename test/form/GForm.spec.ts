// @vitest-environment happy-dom
import { mount, flushPromises } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import GForm from '@/components/ui/form/GForm.vue'
import GFormItem from '@/components/ui/form/GFormItem.vue'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
describe('GForm rules', () => {
  it('keeps reactive context, binds the slot inputId and disables native controls', async () => {
    const w = mount(GForm, { props: { model: { a: '' } }, slots: {
      default: () => h(GFormItem, { label: 'A', name: 'a' }, {
        default: ({ inputId, disabled, size }: any) => h('input', { id: inputId, 'data-disabled': disabled, 'data-size': size })
      })
    } })
    await w.setProps({ labelWidth: '180px', disabled: true, size: 'large' })
    expect(w.get('label').attributes('style')).toContain('180px')
    expect(w.get('input').attributes('data-disabled')).toBe('true')
    expect(w.get('input').attributes('data-size')).toBe('large')
    expect(w.get('fieldset').attributes('disabled')).toBeDefined()
    expect(w.get('input').attributes('id')).toBe(w.get('label').attributes('for'))
    await w.setProps({ labelPosition: 'top', disabled: false })
    expect(w.get('.g-form-item').classes()).toContain('g-form-item--vertical')
    expect(w.get('fieldset').attributes('disabled')).toBeUndefined()
  })
  it('routes automatic triggers and ignores pending validation after clear or newer runs', async () => {
    let finish!: (v: string) => void
    const check = vi.fn((v: string) => v === 'old' ? new Promise<string>(r => { finish = r }) : true)
    const blur = vi.fn(() => 'blur only')
    const w = mount(GForm, { props: { model: { a: 'old' }, rules: { a: [
      { validator: check, trigger: 'input' }, { validator: blur, trigger: 'blur' }
    ] } }, slots: { default: () => h(GFormItem, { name: 'a' }, { default: () => h('input') }) } })
    await w.get('input').trigger('input')
    expect(check).toHaveBeenCalledTimes(1)
    expect(blur).not.toHaveBeenCalled()
    await w.setProps({ model: { a: 'new' } })
    await w.get('input').trigger('input')
    finish('stale')
    await flushPromises()
    expect(w.find('.g-form-item__error').exists()).toBe(false)
    await w.get('input').trigger('focusout')
    await flushPromises()
    expect(w.get('.g-form-item__error').text()).toBe('blur only')
    await w.setProps({ model: { a: 'old' } })
    const pending = w.vm.validateField('a')
    w.vm.clearValidation()
    finish('stale')
    await pending
    expect(w.find('.g-form-item__error').exists()).toBe(false)
  })
  it('lets explicit empty error show help without destroying the form error', async () => {
    const w = mount(GFormItem, { props: { name: 'a', error: '', help: 'help' }, global: { provide: {
      gForm: { labelPosition: 'top', errors: { a: 'internal' }, clearValidation: vi.fn() }
    } } })
    expect(w.find('.g-form-item__error').exists()).toBe(false)
    expect(w.get('.g-form-item__help').text()).toBe('help')
    await w.setProps({ error: 'external' })
    expect(w.get('.g-form-item__error').text()).toBe('external')
    await w.setProps({ error: undefined })
    expect(w.get('.g-form-item__error').text()).toBe('internal')
  })
  it.each([
    [{ a: 0 }, { a: { required: true } }, true],
    [{ a: false }, { a: { required: true } }, true],
    [{ a: [] }, { a: { required: true } }, false],
    [{}, { a: { required: true } }, false],
    [{ a: -1 }, { a: { min: 0 } }, false],
    [{ a: 1 }, { a: { max: 0 } }, false],
    [{ a: 'x' }, { a: { max: 0 } }, false],
    [{ a: 'x' }, { a: { minLength: 2 } }, false],
  ])('validates missing/zero/length boundary %#', async (model, rules, valid) => {
    const w = mount(GForm, { props: { model, rules } })
    expect(await w.vm.validate()).toBe(valid)
  })
})
