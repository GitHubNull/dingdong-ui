import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GModal from '../../src/components/ui/feedback/GModal.vue'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const wrappers: VueWrapper[] = []
function modal(props: Record<string, unknown> = {}, slots = {}) {
  const w = mount(GModal, { attachTo: document.body, props: { modelValue: false, ...props }, slots })
  wrappers.push(w)
  return w
}
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); document.body.innerHTML = ''; document.body.style.overflow = '' })

describe('GModal lifecycle contract', () => {
  it('locks reactively per owner and restores the original overflow', async () => {
    document.body.style.overflow = 'scroll'
    const a = modal(); const b = modal()
    await a.setProps({ modelValue: true })
    expect(document.body.style.overflow).toBe('hidden')
    await b.setProps({ modelValue: true })
    await a.setProps({ modelValue: false })
    expect(document.body.style.overflow).toBe('hidden')
    a.unmount(); wrappers.splice(wrappers.indexOf(a), 1)
    expect(document.body.style.overflow).toBe('hidden')
    await b.setProps({ modelValue: false })
    expect(document.body.style.overflow).toBe('scroll')
    b.vm.handleBodyScroll(true)
    expect(document.body.style.overflow).toBe('hidden')
    b.vm.handleBodyScroll(false)
    expect(document.body.style.overflow).toBe('scroll')
  })

  it('emits actual visibility transitions once, not a speculative close request', async () => {
    const w = modal({ modelValue: true })
    await nextTick()
    expect(w.emitted('open')).toHaveLength(1)
    ;(document.querySelector('.g-modal__close') as HTMLElement).click()
    await nextTick()
    expect(w.emitted('update:modelValue')).toEqual([[false]])
    expect(w.emitted('close')).toBeUndefined()
    await w.setProps({ modelValue: false })
    expect(w.emitted('close')).toHaveLength(1)
    await w.setProps({ modelValue: true })
    expect(w.emitted('open')).toHaveLength(2)
    await w.setProps({ modelValue: false })
    expect(w.emitted('close')).toHaveLength(2)
  })

  it('preserves real slot state unless destroyOnClose is true', async () => {
    const Counter = defineComponent({ setup() { const n = ref(0); return () => h('button', { class: 'counter', onClick: () => n.value++ }, n.value) } })
    const w = modal({ modelValue: true }, { default: () => h(Counter) })
    ;(document.querySelector('.counter') as HTMLElement).click(); await nextTick()
    await w.setProps({ modelValue: false }); await w.setProps({ modelValue: true })
    expect(document.querySelector('.counter')?.textContent).toBe('1')
    await w.setProps({ destroyOnClose: true, modelValue: false })
    expect(document.querySelector('.counter')).toBeNull()
    await w.setProps({ modelValue: true })
    expect(document.querySelector('.counter')?.textContent).toBe('0')
  })

  it('handles escape only at the visible top, traps focus and restores the opener', async () => {
    const opener = document.createElement('button'); document.body.append(opener); opener.focus()
    const a = modal({ modelValue: true }, { default: '<input class="first"><button class="last">last</button>' })
    await nextTick()
    expect(document.querySelector('.g-modal')?.contains(document.activeElement)).toBe(true)
    const b = modal({ modelValue: true, closeOnEscape: false }); await nextTick()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(a.emitted('update:modelValue')).toBeUndefined()
    await b.setProps({ closeOnEscape: true })
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(b.emitted('update:modelValue')).toEqual([[false]])
    expect(a.emitted('update:modelValue')).toBeUndefined()
    await b.setProps({ modelValue: false })
    expect(document.querySelector('.g-modal')?.contains(document.activeElement)).toBe(true)
    const last = document.querySelector('.last') as HTMLElement; last.focus()
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
    expect(document.activeElement).toBe(document.querySelector('.g-modal__close'))
    await a.setProps({ modelValue: false })
    expect(document.activeElement).toBe(opener)
  })

  it('preserves all named slots, title, close policies, attributes and legacy sizes', async () => {
    const w = modal({ modelValue: true, title: 'Title', class: 'consumer', style: { color: 'red' }, closable: false, maskClosable: false, closeOnEscape: false }, {
      header: 'Header', 'header-actions': '<button class="action">action</button>', default: 'Body', footer: 'Footer'
    })
    expect(document.querySelector('.g-modal__header')?.textContent).toContain('Header')
    expect(document.querySelector('.action')).not.toBeNull()
    expect(document.querySelector('.g-modal__body')?.textContent).toBe('Body')
    expect(document.querySelector('.g-modal__footer')?.textContent).toBe('Footer')
    expect(document.querySelector('.g-modal__close')).toBeNull()
    const overlay = document.querySelector('.g-modal-overlay') as HTMLElement
    expect(overlay.classList.contains('consumer')).toBe(true)
    expect(overlay.style.color).toBe('red')
    overlay.click(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(w.emitted('update:modelValue')).toBeUndefined()
    for (const [size, cls] of [['small', 'w-96'], ['medium', 'w-[32rem]'], ['large', 'w-[48rem]'], ['xlarge', 'w-[88rem]'], ['fullscreen', 'g-modal--fullscreen']] as const) {
      await w.setProps({ size })
      expect(document.querySelector('.g-modal')?.classList.contains(cls)).toBe(true)
    }
    await w.setProps({ maskClosable: true })
    overlay.click()
    expect(w.emitted('update:modelValue')).toEqual([[false]])
  })

  it('honors exact zero dimensions and fullscreen independently of dimensions', () => {
    modal({ modelValue: true, width: 0, height: 0, size: 'fullscreen' })
    const box = document.querySelector('.g-modal') as HTMLElement
    expect(box.style.width).toBe('0px')
    expect(box.style.height).toBe('0px')
    expect(box.classList.contains('g-modal--fullscreen')).toBe(true)
  })
})

describe('GModal persistMaximize', () => {
  it('resets maximize on close by default and preserves it with persistMaximize', async () => {
    const a = modal({ modelValue: true, maximizable: true })
    ;(document.querySelector('[data-testid="modal-maximize"]') as HTMLButtonElement).click()
    await nextTick()
    expect(document.querySelector('.g-modal')?.classList.contains('g-modal--fullscreen')).toBe(true)
    await a.setProps({ modelValue: false })
    await nextTick()
    await a.setProps({ modelValue: true })
    await nextTick()
    expect(document.querySelector('.g-modal')?.classList.contains('g-modal--fullscreen')).toBe(false)

    await a.setProps({ persistMaximize: true })
    ;(document.querySelector('[data-testid="modal-maximize"]') as HTMLButtonElement).click()
    await nextTick()
    expect(document.querySelector('.g-modal')?.classList.contains('g-modal--fullscreen')).toBe(true)
    await a.setProps({ modelValue: false })
    await nextTick()
    await a.setProps({ modelValue: true })
    await nextTick()
    expect(document.querySelector('.g-modal')?.classList.contains('g-modal--fullscreen')).toBe(true)
  })
})
