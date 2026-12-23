// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import GCodeEditor from '@/components/ui/form/GCodeEditor.vue'
import { i18n } from '@/i18n'

const global = { plugins: [i18n] }
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
describe('GCodeEditor', () => {
  it('initializes and updates autoResize and attaches dark theme to the gutter root', async () => {
    const w = mount(GCodeEditor, { global, props: { modelValue: 'a\nb', minHeight: '140px', theme: 'dark' } })
    await nextTick()
    const el = w.get('textarea').element
    expect(el.style.height).toBe('140px')
    expect(w.classes()).toContain('g-code-editor--dark')
    Object.defineProperty(el, 'scrollHeight', { configurable: true, value: 300 })
    await w.setProps({ maxHeight: '200px' })
    await nextTick()
    expect(el.style.height).toBe('200px')
    await w.setProps({ autoResize: false, theme: 'light' })
    await nextTick()
    expect(el.style.height).toBe('')
    expect(w.classes()).not.toContain('g-code-editor--dark')
    await w.setProps({ autoResize: true })
    await nextTick()
    expect(el.style.height).toBe('200px')
  })
  it.each(['readonly', 'disabled'] as const)('never edits on Tab while %s', async flag => {
    const w = mount(GCodeEditor, { global, props: { modelValue: 'abc', [flag]: true } })
    await w.get('textarea').trigger('keydown', { key: 'Tab' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
  it('applies the fill layout class without pinning an inline textarea height', async () => {
    const w = mount(GCodeEditor, { global, props: { modelValue: 'a', fill: true, autoResize: false } })
    await nextTick()
    expect(w.classes()).toContain('g-code-editor--fill')
    expect(w.get('textarea').element.style.height).toBe('')
  })
  it('emits one-based active caret lines on keyboard, mouse/select and input paths', async () => {
    const w = mount(GCodeEditor, { global, props: { modelValue: 'a\nb\nc' } })
    const input = w.get('textarea')
    input.element.setSelectionRange(2, 2)
    await input.trigger('keyup', { key: 'ArrowDown' })
    expect(w.emitted('line-change')).toEqual([[2]])
    input.element.setSelectionRange(4, 4)
    await input.trigger('click')
    await input.trigger('select')
    expect(w.emitted('line-change')).toEqual([[2], [3]])
    input.element.value = 'first\nsecond'
    input.element.setSelectionRange(7, 7)
    await input.trigger('input')
    expect(w.emitted('line-change')).toEqual([[2], [3], [2]])
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['first\nsecond'])
  })
})
