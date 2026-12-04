// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'

import GInputTags from '@/components/ui/form/GInputTags.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountTags(props: Record<string, unknown> = {}, slots: Record<string, any> = {}) {
  return mount(GInputTags, {
    props,
    slots,
    global: { plugins: [i18n] },
    attachTo: document.body
  })
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('GInputTags', () => {
  it('建议键盘跳过禁用项，IME Enter 不提交半成品', async () => {
    const wrapper = mountTags({ typeahead: true, suggestions: [{ label: 'blocked', disabled: true }, { label: 'ok' }] })
    const input = wrapper.get('input[type=text]')
    await input.setValue('draft')
    await input.trigger('keydown', { key: 'Enter', isComposing: true })
    expect(wrapper.emitted('add')).toBeUndefined()
    await input.setValue('')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')?.[0]).toEqual([{ value: 'ok' }])
    wrapper.unmount()
  })
  it('动态禁用关闭建议层并取消 complete，保留隐藏表单字段禁用语义', async () => {
    vi.useFakeTimers()
    const wrapper = mountTags({ typeahead: true, suggestions: ['a'], name: 'tags', defaultValue: ['b'] })
    await wrapper.get('input[type=text]').setValue('a')
    await wrapper.setProps({ disabled: true })
    expect(document.body.querySelector('.g-inputtags-overlay')).toBeNull()
    expect(wrapper.get('input[type=hidden]').attributes('disabled')).toBeDefined()
    vi.runAllTimers()
    expect(wrapper.emitted('complete')).toBeUndefined()
    wrapper.unmount()
  })
  it('受控值未回写时不自行修改标签，外部更新后同步', async () => {
    const wrapper = mountTags({ modelValue: ['a'] })
    await wrapper.get('input[type=text]').setValue('b')
    await wrapper.get('input[type=text]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a', 'b']])
    expect(wrapper.findAll('.g-inputtags__chip')).toHaveLength(1)
    await wrapper.setProps({ modelValue: ['a', 'b'] })
    expect(wrapper.findAll('.g-inputtags__chip')).toHaveLength(2)
    wrapper.unmount()
  })
  it('渲染 chips 与输入框，Enter 添加标签', async () => {
    const wrapper = mountTags({ modelValue: ['vue'] })
    expect(wrapper.findAll('.g-inputtags__chip')).toHaveLength(1)
    const input = wrapper.find('.g-inputtags__input')
    await input.setValue('react')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['vue', 'react']])
    expect(wrapper.emitted('add')?.[0]).toEqual([{ value: 'react' }])
    expect((input.element as HTMLInputElement).value).toBe('')
  })

  it('defaultValue 非受控初始值', () => {
    const wrapper = mountTags({ defaultValue: ['a', 'b'] })
    expect(wrapper.findAll('.g-inputtags__chip')).toHaveLength(2)
  })

  it('minLength/duplicate/max 拒绝规则', async () => {
    const wrapper = mountTags({ modelValue: ['ab'], minLength: 2, max: 2 })
    const input = wrapper.find('.g-inputtags__input')
    // 太短
    await input.setValue('x')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')).toBeFalsy()
    // 重复
    await input.setValue('ab')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')).toBeFalsy()
    // 正常添加到 max
    await input.setValue('cd')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')?.[0]).toEqual([{ value: 'cd' }])
    await wrapper.setProps({ modelValue: ['ab', 'cd'] })
    await input.setValue('ef')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')).toHaveLength(1)
  })

  it('移除按钮与 Backspace 删除最后一个', async () => {
    const wrapper = mountTags({ modelValue: ['a', 'b'] })
    await wrapper.findAll('.g-inputtags__chip-remove')[0].trigger('click')
    expect(wrapper.emitted('remove')?.[0]).toEqual([{ value: 'a', index: 0 }])
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['b']])

    await wrapper.setProps({ modelValue: ['b'] })
    const input = wrapper.find('.g-inputtags__input')
    await input.trigger('keydown', { key: 'Backspace' })
    expect(wrapper.emitted('remove')?.[1]).toEqual([{ value: 'b', index: 0 }])
  })

  it('delimiter 输入拆分与 addOnPaste 粘贴拆分', async () => {
    const wrapper = mountTags({ delimiter: ',', addOnPaste: true })
    const input = wrapper.find('.g-inputtags__input')
    await input.setValue('a,b,c')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a', 'b', 'c']])

    const pasteEvent = new Event('paste') as ClipboardEvent
    Object.defineProperty(pasteEvent, 'clipboardData', { value: { getData: () => 'x,y' } })
    input.element.dispatchEvent(pasteEvent)
    await nextTick()
    const updates = wrapper.emitted('update:modelValue')!
    expect(updates[updates.length - 1]).toEqual([['a', 'b', 'c', 'x', 'y']])
  })

  it('addOnBlur 失焦添加', async () => {
    const wrapper = mountTags({ addOnBlur: true })
    const input = wrapper.find('.g-inputtags__input')
    await input.setValue('blur-tag')
    await input.trigger('blur')
    expect(wrapper.emitted('add')?.[0]).toEqual([{ value: 'blur-tag' }])
  })

  it('name 生成隐藏输入', () => {
    const wrapper = mountTags({ name: 'tags', modelValue: ['a', 'b'] })
    const hidden = wrapper.find('input[type="hidden"]')
    expect(hidden.attributes('name')).toBe('tags')
    expect(hidden.attributes('value')).toBe('a,b')
  })

  it('disabled 禁止输入与删除', async () => {
    const wrapper = mountTags({ disabled: true, modelValue: ['a'] })
    expect(wrapper.find('.g-inputtags__input').attributes('disabled')).toBeDefined()
    await wrapper.find('.g-inputtags__chip-remove').trigger('click')
    expect(wrapper.emitted('remove')).toBeFalsy()
  })

  it('chip 插槽与 removeCallback', async () => {
    const wrapper = mountTags(
      { modelValue: ['custom'] },
      {
        chip: ({ value, removeCallback }: any) =>
          h('button', { class: 'custom-chip', onClick: () => removeCallback() }, value)
      }
    )
    const chip = wrapper.find('.custom-chip')
    expect(chip.text()).toBe('custom')
    await chip.trigger('click')
    expect(wrapper.emitted('remove')?.[0]).toEqual([{ value: 'custom', index: 0 }])
  })

  it('typeahead：输入延迟后过滤建议并 Enter 选中', async () => {
    vi.useFakeTimers()
    const wrapper = mountTags({
      typeahead: true,
      delay: 100,
      suggestions: ['Vue', 'React', 'Vuetify'],
      autoOptionFocus: true
    })
    const input = wrapper.find('.g-inputtags__input')
    await input.setValue('vu')
    vi.advanceTimersByTime(120)
    await nextTick()
    expect(wrapper.emitted('complete')?.[0]?.[0]).toMatchObject({ query: 'vu' })
    const overlay = document.body.querySelector('.g-inputtags-overlay')
    expect(overlay).toBeTruthy()
    const options = overlay!.querySelectorAll('.g-inputtags-overlay__option')
    expect(options).toHaveLength(2)
    // autoOptionFocus 聚焦第一项，Enter 选中
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')?.[0]).toEqual([{ value: 'Vue' }])
  })

  it('typeahead：分组建议渲染组标题', async () => {
    vi.useFakeTimers()
    const wrapper = mountTags({
      typeahead: true,
      delay: 0,
      suggestions: [
        { label: '框架', items: ['Vue', 'React'] },
        { label: '语言', items: ['TS'] }
      ],
      optionGroupLabel: 'label',
      optionGroupChildren: 'items'
    })
    const input = wrapper.find('.g-inputtags__input')
    await input.setValue('')
    await input.trigger('focus')
    vi.advanceTimersByTime(10)
    await nextTick()
    const groups = document.body.querySelectorAll('.g-inputtags-overlay__group')
    expect(groups).toHaveLength(2)
    expect(groups[0].textContent).toBe('框架')
    expect(document.body.querySelectorAll('.g-inputtags-overlay__option')).toHaveLength(3)
  })

  it('chip 键盘：ArrowLeft 聚焦芯片，Delete 删除', async () => {
    const wrapper = mountTags({ modelValue: ['a', 'b'] })
    const input = wrapper.find('.g-inputtags__input')
    await input.trigger('keydown', { key: 'ArrowLeft' })
    const chips = wrapper.findAll('.g-inputtags__chip')
    expect(document.activeElement).toBe(chips[1].element)
    await chips[1].trigger('keydown', { key: 'Delete' })
    expect(wrapper.emitted('remove')?.[0]).toEqual([{ value: 'b', index: 1 }])
  })

  it('invalid/size/fluid 修饰类', () => {
    const wrapper = mountTags({ invalid: true, size: 'small', fluid: true })
    const root = wrapper.find('.g-inputtags')
    expect(root.classes()).toContain('g-inputtags--invalid')
    expect(root.classes()).toContain('g-inputtags--small')
    expect(root.classes()).toContain('g-inputtags--fluid')
  })
})

describe('GInputTags W6 补齐', () => {
  it('showEmptyMessage=false 时空态不渲染', async () => {
    vi.useFakeTimers()
    const wrapper = mountTags({ typeahead: true, delay: 0, suggestions: [], showEmptyMessage: false })
    const input = wrapper.find('.g-inputtags__input')
    await input.setValue('zzz')
    vi.advanceTimersByTime(10)
    await nextTick()
    expect(document.body.querySelector('.g-inputtags-overlay__empty')).toBeNull()

    const shown = mountTags({ typeahead: true, delay: 0, suggestions: [] })
    const input2 = shown.find('.g-inputtags__input')
    await input2.setValue('zzz')
    vi.advanceTimersByTime(10)
    await nextTick()
    expect(document.body.querySelector('.g-inputtags-overlay__empty')).toBeTruthy()
  })

  it('dataKey 作为建议项 key（对象建议）', async () => {
    vi.useFakeTimers()
    const wrapper = mountTags({
      typeahead: true,
      delay: 0,
      suggestions: [{ id: 7, label: 'Alpha' }],
      optionLabel: 'label',
      dataKey: 'id'
    })
    const input = wrapper.find('.g-inputtags__input')
    await input.setValue('al')
    vi.advanceTimersByTime(10)
    await nextTick()
    const option = document.body.querySelector('.g-inputtags-overlay__option')
    expect(option?.textContent).toContain('Alpha')
  })
})
