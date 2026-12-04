import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GNumberInput from '../../src/components/ui/basic/GNumberInput.vue'
import source from '../../src/components/ui/basic/GNumberInput.vue?raw'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const css = readFileSync(resolve(process.cwd(), 'src/components/ui/basic/GNumberInput.styles.css'), 'utf8')
import { densityCases } from './densityCases'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

densityCases(GNumberInput, 'g-number-input', source + css)

describe('GNumberInput contract', () => {
  it('places both controls on separate sides and keeps arbitrary affixes in normal flow', async () => {
    const w = mount(GNumberInput, { props: { controlsPosition: 'both' }, slots: { prefix: 'long prefix', suffix: 'long suffix' } })
    expect(w.classes()).toContain('g-number-input--both')
    expect(w.classes()).toContain('g-number-input--framed')
    expect(w.get('.g-number-input__control--down').element.parentElement).toBe(w.element)
    expect(w.get('.g-number-input__prefix').element.compareDocumentPosition(w.get('input').element) & 4).toBe(4)
    await w.get('.g-number-input__control--up').trigger('click')
    expect(w.emitted('change')).toEqual([[1]])
    await w.setProps({ controls: false })
    expect(w.findAll('button')).toHaveLength(0)
    expect(css).toContain('.g-number-input--framed .g-number-input__prefix')
  })
  it('keeps committed values controlled when a parent rejects an edit or step', async () => {
    const w = mount(GNumberInput, { props: { modelValue: 3 } })
    await w.get('input').setValue('9')
    expect(w.emitted('update:modelValue')).toEqual([[9]])
    expect(w.get('input').element.value).toBe('3')
    await w.get('.g-number-input__control--up').trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[9], [4]])
    expect(w.get('input').element.value).toBe('3')
    await w.setProps({ modelValue: 4 })
    expect(w.get('input').element.value).toBe('4')
  })
  it('blocks native input/change and steps when disabled or readonly', async () => {
    for (const flag of ['disabled', 'readonly']) {
      const w = mount(GNumberInput, { props: { modelValue: 3, [flag]: true } })
      const input = w.get('input')
      input.element.value = '9'
      input.element.dispatchEvent(new Event('input', { bubbles: true }))
      input.element.dispatchEvent(new Event('change', { bubbles: true }))
      await input.trigger('keydown', { key: 'ArrowUp' })
      expect(w.emitted('update:modelValue')).toBeUndefined()
      expect(w.emitted('input')).toBeUndefined()
      expect(w.emitted('change')).toBeUndefined()
      expect(input.element.value).toBe('3')
    }
  })
})
