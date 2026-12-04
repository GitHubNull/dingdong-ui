import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GTextarea from '../../src/components/ui/basic/GTextarea.vue'
import source from '../../src/components/ui/basic/GTextarea.vue?raw'
import { densityCases } from './densityCases'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

densityCases(GTextarea, 'g-textarea', source)

describe('GTextarea contract', () => {
  it('restores the native value after a parent rejects a controlled edit', async () => {
    const w = mount(GTextarea, { props: { modelValue: 'keep' } })
    await w.get('textarea').setValue('edit')
    expect(w.emitted('update:modelValue')).toEqual([['edit']])
    expect(w.emitted('input')).toEqual([['edit']])
    expect(w.get('textarea').element.value).toBe('keep')
  })
  it('renders a zero maxlength counter outside the text editing area', () => {
    const w = mount(GTextarea, { props: { modelValue: '', showCounter: true, maxlength: 0 } })
    expect(w.find('.g-textarea__counter').exists()).toBe(true)
    expect(w.get('.g-textarea__counter').text()).toBe('0 / 0')
    expect(source).not.toContain('@apply absolute bottom-2 right-2')
  })
  it('does not emit or change the native value when readonly or disabled', () => {
    for (const flag of ['readonly', 'disabled']) {
      const w = mount(GTextarea, { props: { modelValue: 'keep', [flag]: true } })
      const input = w.get('textarea').element
      input.value = 'bad'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      expect(w.emitted('update:modelValue')).toBeUndefined()
      expect(w.emitted('input')).toBeUndefined()
      expect(input.value).toBe('keep')
    }
  })
})
