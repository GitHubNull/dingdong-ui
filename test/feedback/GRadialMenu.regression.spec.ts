// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { i18n } from '@/i18n'
import GRadialMenu from '@/components/ui/feedback/GRadialMenu.vue'
import { track, mountMenu, openAt } from './radialMenuTestUtils'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('GRadialMenu contract regressions', () => {
  it('展开的祖先动态禁用时撤回子环并阻止子操作', async () => {
    const command = vi.fn()
    const wrapper = mountMenu({ items: [{ label: 'A', children: [{ label: 'child', command }] }] })
    await openAt(wrapper)
    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')
    expect(wrapper.find('[data-level="2"]').exists()).toBe(true)
    await wrapper.setProps({ items: [{ label: 'A', disabled: true, children: [{ label: 'child', command }] }] })
    expect(wrapper.find('[data-level="2"]').exists()).toBe(false)
    expect(wrapper.emitted('ring-change')?.slice(-1)).toEqual([[1]])
    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Enter' })
    expect(command).not.toHaveBeenCalled()
  })

  it('受控模式实际 Teleport 面板 Escape 只请求一次关闭', async () => {
    const wrapper = track(mount(GRadialMenu, {
      props: { items: [{ label: 'A' }], visible: true },
      global: { plugins: [i18n] }, attachTo: document.body
    }))
    await nextTick()
    document.querySelector('[role="menu"]')!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape', bubbles: true, cancelable: true
    }))
    await nextTick()
    expect(wrapper.emitted('update:visible')).toEqual([[false]])
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
  })
})
