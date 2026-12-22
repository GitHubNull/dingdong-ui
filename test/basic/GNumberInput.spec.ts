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
  it('stepOnly blocks typing/paste/change while keeping step buttons and arrow keys active', async () => {
    const w = mount(GNumberInput, {
      props: { modelValue: 5, size: 'small', min: 1.5, max: 15, step: 0.5, precision: 1, stepOnly: true },
      slots: { suffix: '秒' }
    })
    const input = w.get('input')
    const up = w.get('.g-number-input__control--up')
    const down = w.get('.g-number-input__control--down')
    expect(w.classes()).toContain('g-number-input--framed')
    expect(input.attributes('readonly')).toBeDefined()
    expect(input.classes()).toContain('g-number-input__input--step-only')
    expect(up.attributes('disabled')).toBeUndefined()
    expect(down.attributes('disabled')).toBeUndefined()

    input.element.value = '12.5'
    input.element.dispatchEvent(new Event('input', { bubbles: true }))
    input.element.dispatchEvent(new Event('change', { bubbles: true }))
    await w.vm.$nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('input')).toBeUndefined()
    expect((input.element as HTMLInputElement).value).toBe('5.0')

    for (const eventInit of [
      { key: '5' },
      { key: '.' },
      { key: 'Backspace' },
      { key: 'Delete' },
      { key: 'v', ctrlKey: true },
      { key: 'V', metaKey: true }
    ]) {
      const event = new KeyboardEvent('keydown', { ...eventInit, cancelable: true })
      input.element.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    const tabEvent = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    input.element.dispatchEvent(tabEvent)
    expect(tabEvent.defaultPrevented).toBe(false)

    const pasteEvent = new Event('paste', { cancelable: true })
    input.element.dispatchEvent(pasteEvent)
    expect(pasteEvent.defaultPrevented).toBe(true)

    await up.trigger('click')
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual([5.5])
    await w.setProps({ modelValue: 5.5 })
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual([5])
  })
})
