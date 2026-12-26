// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'

import { i18n } from '@/i18n'
import GNumberPad from '@/components/ui/basic/GNumberPad.vue'
import source from '@/components/ui/basic/GNumberPad.vue?raw'
import { densityCases } from './densityCases'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

densityCases(GNumberPad, 'g-number-pad', source)

function mountPad(props: Record<string, unknown> = {}) {
  return mount(GNumberPad, { props, global: { plugins: [i18n] } })
}

describe('GNumberPad', () => {
  it('renders ten digit keys plus clear and backspace in calculator layout', () => {
    const w = mountPad()
    const digits = w.findAll('.g-number-pad__key--digit')
    expect(digits.map(d => d.attributes('data-digit'))).toEqual(['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'])
    expect(w.findAll('.g-number-pad__key--clear').length).toBe(1)
    expect(w.findAll('.g-number-pad__key--backspace').length).toBe(1)
  })

  it('appends digits on click and emits both events', async () => {
    const w = mountPad({ modelValue: '12' })
    await w.find('[data-digit="3"]').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['123']])
    expect(w.emitted('input')).toEqual([['123']])
    await w.setProps({ modelValue: '123' })
    expect(w.get('.g-number-pad__display').text()).toBe('123')
  })

  it('supports v-model round trips', async () => {
    const model = ref('')
    const w = mount(GNumberPad, {
      props: { modelValue: model.value, 'onUpdate:modelValue': (v: string) => { model.value = v } },
      global: { plugins: [i18n] }
    })
    await w.find('[data-digit="5"]').trigger('click')
    await w.setProps({ modelValue: model.value })
    await w.find('[data-digit="0"]').trigger('click')
    expect(model.value).toBe('50')
  })

  it('strips non-digit characters from the bound value', async () => {
    const w = mountPad({ modelValue: 'a1b' })
    await w.find('[data-digit="2"]').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['12']])
  })

  it('removes the last digit with backspace', async () => {
    const w = mountPad({ modelValue: '123' })
    await w.find('.g-number-pad__key--backspace').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['12']])
  })

  it('clears the value with the clear key', async () => {
    const w = mountPad({ modelValue: '123' })
    await w.find('.g-number-pad__key--clear').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['']])
  })

  it('does not emit backspace or clear on an empty value', async () => {
    const w = mountPad({ modelValue: '' })
    await w.find('.g-number-pad__key--backspace').trigger('click')
    await w.find('.g-number-pad__key--clear').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('enforces maxlength', async () => {
    const w = mountPad({ modelValue: '12', maxlength: 3 })
    await w.find('[data-digit="3"]').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['123']])
    await w.setProps({ modelValue: '123' })
    await w.find('[data-digit="4"]').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['123']])
  })

  it('renders keys and display in the chosen numeral system', async () => {
    const w = mountPad({ modelValue: '105', numerals: 'chinese' })
    expect(w.get('.g-number-pad__display').text()).toBe('一〇五')
    expect(w.find('[data-digit="5"]').text()).toBe('五')
    await w.setProps({ numerals: 'roman' })
    expect(w.get('.g-number-pad__display').text()).toBe('ⅠNⅤ')
    expect(w.find('[data-digit="0"]').text()).toBe('N')
  })

  it('announces the roman zero key as N', () => {
    const w = mountPad({ numerals: 'roman' })
    expect(w.find('[data-digit="0"]').attributes('aria-label')).toBe('数字 N')
  })

  it('keeps the model value as plain digits regardless of numeral system', async () => {
    const w = mountPad({ modelValue: '', numerals: 'chinese-formal' })
    await w.find('[data-digit="9"]').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['9']])
  })

  it('types digits with the keyboard and supports Backspace/Delete', async () => {
    const w = mountPad({ modelValue: '1' })
    const root = w.get('.g-number-pad')
    await root.trigger('keydown', { key: '2' })
    await w.setProps({ modelValue: '12' })
    await root.trigger('keydown', { key: '3' })
    expect(w.emitted('update:modelValue')).toEqual([['12'], ['123']])
    await w.setProps({ modelValue: '123' })
    await root.trigger('keydown', { key: 'Backspace' })
    expect(w.emitted('update:modelValue')?.[2]).toEqual(['12'])
    await w.setProps({ modelValue: '12' })
    await root.trigger('keydown', { key: 'Delete' })
    expect(w.emitted('update:modelValue')?.[3]).toEqual([''])
  })

  it('ignores all input when disabled', async () => {
    const w = mountPad({ modelValue: '1', disabled: true })
    await w.find('[data-digit="2"]').trigger('click')
    await w.find('.g-number-pad__key--backspace').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.find('[data-digit="2"]').attributes('disabled')).toBeDefined()
  })

  it('exposes the group aria label from i18n', () => {
    const w = mountPad()
    expect(w.get('.g-number-pad').attributes('aria-label')).toBe('数字键盘')
  })

  it('shows no dot key by default', () => {
    const w = mountPad()
    expect(w.findAll('.g-number-pad__key--dot').length).toBe(0)
    expect(w.findAll('.g-number-pad__key--full').length).toBe(0)
  })

  it('keeps the C-0-backspace layout when decimal is on but numerals is not arabic', () => {
    const w = mountPad({ decimal: true, numerals: 'chinese' })
    expect(w.findAll('.g-number-pad__key--dot').length).toBe(0)
    const keys = w.findAll('.g-number-pad__key')
    expect(keys[9].classes()).toContain('g-number-pad__key--clear')
    expect(keys[10].classes()).toContain('g-number-pad__key--digit')
    expect(keys[11].classes()).toContain('g-number-pad__key--backspace')
  })

  it('lays out 0-dot-backspace over a full-width red clear row when decimal is on', () => {
    const w = mountPad({ decimal: true })
    const keys = w.findAll('.g-number-pad__key')
    expect(keys.map(k => k.classes().find(c => c.startsWith('g-number-pad__key--') && c !== 'g-number-pad__key'))).toEqual([
      'g-number-pad__key--digit', 'g-number-pad__key--digit', 'g-number-pad__key--digit',
      'g-number-pad__key--digit', 'g-number-pad__key--digit', 'g-number-pad__key--digit',
      'g-number-pad__key--digit', 'g-number-pad__key--digit', 'g-number-pad__key--digit',
      'g-number-pad__key--digit', 'g-number-pad__key--dot', 'g-number-pad__key--backspace',
      'g-number-pad__key--clear'
    ])
    const clear = keys[12]
    expect(clear.classes()).toContain('g-number-pad__key--full')
    expect(clear.text()).toBe('C')
    expect(clear.attributes('aria-label')).toBe('清空')
  })

  it('announces the dot key from i18n', () => {
    const w = mountPad({ decimal: true })
    expect(w.find('.g-number-pad__key--dot').attributes('aria-label')).toBe('小数点')
    expect(w.find('.g-number-pad__key--dot').text()).toBe('.')
  })

  it('appends a single dot and pads an empty value to 0.', async () => {
    const w = mountPad({ decimal: true })
    await w.find('.g-number-pad__key--dot').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['0.']])
    await w.setProps({ modelValue: '0.' })
    await w.find('.g-number-pad__key--dot').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['0.']])
    await w.find('[data-digit="5"]').trigger('click')
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['0.5'])
  })

  it('preserves an existing dot in the bound value and counts it towards maxlength', async () => {
    const w = mountPad({ decimal: true, modelValue: '12.5' })
    expect(w.get('.g-number-pad__display').text()).toBe('12.5')
    await w.find('.g-number-pad__key--dot').trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const capped = mountPad({ decimal: true, modelValue: '12.', maxlength: 3 })
    await capped.find('[data-digit="5"]').trigger('click')
    expect(capped.emitted('update:modelValue')).toBeUndefined()
  })

  it('removes the dot with backspace like any other character', async () => {
    const w = mountPad({ decimal: true, modelValue: '12.5' })
    await w.find('.g-number-pad__key--backspace').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['12.']])
  })

  it('types the dot with the keyboard when decimal is on', async () => {
    const w = mountPad({ decimal: true, modelValue: '1' })
    const root = w.get('.g-number-pad')
    await root.trigger('keydown', { key: '.' })
    expect(w.emitted('update:modelValue')).toEqual([['1.']])
    const plain = mountPad({ modelValue: '1' })
    await plain.get('.g-number-pad').trigger('keydown', { key: '.' })
    expect(plain.emitted('update:modelValue')).toBeUndefined()
  })
})
