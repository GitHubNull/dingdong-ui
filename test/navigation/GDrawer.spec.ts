// @vitest-environment happy-dom
import { mount, flushPromises, DOMWrapper } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GDrawer from '@/components/ui/navigation/GDrawer.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const create = (props = {}, slots = {}) => mount(GDrawer, {
  props: { modelValue: true, ...props }, slots,
  global: { plugins: [i18n], stubs: { teleport: false } }, attachTo: document.body
})
afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks() })

describe('GDrawer 契约', () => {
  it('打开转移焦点，仅顶层响应 ESC，关闭恢复焦点', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const first = create({ title: '底层' })
    await flushPromises()
    const firstClose = document.querySelector('.g-drawer__close') as HTMLButtonElement
    expect(document.activeElement).toBe(firstClose)
    const second = create({ title: '顶层' })
    await flushPromises()
    expect(document.activeElement).toBe(document.querySelectorAll('.g-drawer__close')[1])
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(second.emitted('close')).toHaveLength(1)
    expect(first.emitted('close')).toBeUndefined()
    expect(document.activeElement).toBe(firstClose)
    second.unmount()
    first.unmount()
    expect(document.activeElement).toBe(opener)
  })
  it('同次 beforeClose 只执行一次，旧异步结果不能关闭重新打开的抽屉', async () => {
    let resolve!: (value: boolean) => void
    const beforeClose = vi.fn(() => new Promise<boolean>(done => { resolve = done }))
    const wrapper = create({ beforeClose })
    const pending = (wrapper.vm as any).close()
    void (wrapper.vm as any).close()
    expect(beforeClose).toHaveBeenCalledTimes(1)
    await wrapper.setProps({ modelValue: false })
    await wrapper.setProps({ modelValue: true })
    resolve(true)
    await pending
    await flushPromises()
    expect((document.querySelector('.g-drawer') as HTMLElement).style.display).not.toBe('none')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })
  it('卸载移除键盘监听，不再执行 beforeClose', async () => {
    const beforeClose = vi.fn(() => true)
    const wrapper = create({ beforeClose })
    wrapper.unmount()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(beforeClose).not.toHaveBeenCalled()
  })
  it('初始打开及内部关闭均发一次生命周期事件，父级回写不重复', async () => {
    const wrapper = create()
    expect(wrapper.emitted('open')).toHaveLength(1)
    await (wrapper.vm as any).close()
    await flushPromises()
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    await wrapper.setProps({ modelValue: false })
    expect(wrapper.emitted('close')).toHaveLength(1)
    await wrapper.setProps({ modelValue: true })
    expect(wrapper.emitted('open')).toHaveLength(2)
    wrapper.unmount()
  })
  it('destroyOnClose=false 保留槽状态，true 关闭后销毁', async () => {
    let mounts = 0
    const Counter = defineComponent({ setup() {
      mounts++
      const count = ref(0)
      return () => h('button', { class: 'counter', onClick: () => count.value++ }, count.value)
    } })
    const wrapper = create({}, { default: () => h(Counter) })
    await new DOMWrapper(document.body).find('.counter').trigger('click')
    expect(new DOMWrapper(document.body).find('.counter').text()).toBe('1')
    await wrapper.setProps({ modelValue: false })
    expect(new DOMWrapper(document.body).find('.counter').exists()).toBe(true)
    expect(mounts).toBe(1)
    expect(new DOMWrapper(document.body).find('.counter').text()).toBe('1')
    await wrapper.setProps({ modelValue: true })
    expect(new DOMWrapper(document.body).find('.counter').text()).toBe('1')
    await wrapper.setProps({ destroyOnClose: true, modelValue: false })
    expect(new DOMWrapper(document.body).find('.counter').exists()).toBe(false)
    wrapper.unmount()
  })
})
