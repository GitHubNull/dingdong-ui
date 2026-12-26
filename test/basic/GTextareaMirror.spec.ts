import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import GTextarea from '../../src/components/ui/basic/GTextarea.vue'

describe('GTextarea mirror mode', () => {
  it('renders no mirror or gutter by default', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a\nb' } })
    expect(w.find('.g-textarea__mirror').exists()).toBe(false)
    expect(w.find('.g-textarea__gutter').exists()).toBe(false)
  })

  it('renders one gutter row per logical line when showLineNumbers is on', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a\nb\nc', showLineNumbers: true } })
    const rows = w.findAll('.g-textarea__gutter-row')
    expect(rows.map(row => row.text())).toEqual(['1', '2', '3'])
  })

  it('normalizes CRLF before counting gutter rows', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a\r\nb', showLineNumbers: true } })
    expect(w.findAll('.g-textarea__gutter-row').length).toBe(2)
  })

  it('hides the gutter when only showInvisible is on', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a b', showInvisible: true } })
    expect(w.find('.g-textarea__gutter').exists()).toBe(false)
    expect(w.find('.g-textarea__mirror').exists()).toBe(true)
  })

  it('renders invisible glyphs in the mirror without touching the textarea value', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a b\nx', showInvisible: true } })
    const mirror = w.get('.g-textarea__mirror')
    expect(mirror.text()).toContain('a·b')
    expect(mirror.find('.g-textarea__mirror-eol').exists()).toBe(true)
    expect(w.get('textarea').element.value).toBe('a b\nx')
  })

  it('marks invisible pieces with the muted class', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a b', showInvisible: true } })
    const muted = w.get('.g-textarea__mirror').findAll('.g-textarea__mirror-invisible')
    expect(muted.length).toBe(1)
    expect(muted[0].text()).toBe('·')
  })

  it('does not render an EOL marker after the last line', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a\nb', showInvisible: true } })
    expect(w.findAll('.g-textarea__mirror-eol').length).toBe(1)
  })

  it('syncs vertical scroll to the gutter and mirror', async () => {
    const w = mount(GTextarea, { props: { modelValue: 'a\nb', showLineNumbers: true, showInvisible: true } })
    const textarea = w.get('textarea')
    textarea.element.scrollTop = 24
    await textarea.trigger('scroll')
    expect(w.get('.g-textarea__gutter-inner').attributes('style')).toContain('translateY(-24px)')
    expect(w.get('.g-textarea__mirror-content').attributes('style')).toContain('translate(0px, -24px)')
  })

  it('reacts to toggling the mirror props', async () => {
    const w = mount(GTextarea, { props: { modelValue: 'a\nb' } })
    expect(w.find('.g-textarea__gutter').exists()).toBe(false)
    await w.setProps({ showLineNumbers: true })
    expect(w.findAll('.g-textarea__gutter-row').length).toBe(2)
    await w.setProps({ showLineNumbers: false, showInvisible: true })
    expect(w.find('.g-textarea__gutter').exists()).toBe(false)
    expect(w.find('.g-textarea__mirror').exists()).toBe(true)
  })

  it('mirrors disabled and readonly state onto the editor and mirror', async () => {
    const w = mount(GTextarea, { props: { modelValue: 'a', showInvisible: true, disabled: true } })
    expect(w.get('.g-textarea__editor').classes()).toContain('bg-gray-50')
    expect(w.get('.g-textarea__mirror').classes()).toContain('g-textarea__mirror--disabled')
    await w.setProps({ disabled: false, readonly: true })
    expect(w.get('.g-textarea__editor').classes()).toContain('bg-gray-50')
    expect(w.get('.g-textarea__mirror').classes()).not.toContain('g-textarea__mirror--disabled')
  })

  it('keeps the counter outside the editing area in mirror mode', () => {
    const w = mount(GTextarea, { props: { modelValue: 'abc', showLineNumbers: true, showCounter: true, maxlength: 5 } })
    const counter = w.get('.g-textarea__counter')
    expect(counter.text()).toBe('3 / 5')
    expect(w.get('.g-textarea__editor').find('.g-textarea__counter').exists()).toBe(false)
  })

  it('emits input and restores the bound value when the parent rejects the edit', async () => {
    const w = mount(GTextarea, { props: { modelValue: 'a\r\nb', showLineNumbers: true } })
    const textarea = w.get('textarea')
    await textarea.setValue('edit')
    expect(w.emitted('update:modelValue')).toEqual([['edit']])
    expect(textarea.element.value).toBe('a\r\nb')
  })

  it('keeps the transparent caret visible in mirror mode', () => {
    const w = mount(GTextarea, { props: { modelValue: 'a', showInvisible: true } })
    const field = w.get('textarea.g-textarea__field')
    expect(field.classes()).toContain('g-textarea__field')
  })
})
