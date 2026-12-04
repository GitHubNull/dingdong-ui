// @vitest-environment happy-dom
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import GSpeedDial from '@/components/ui/feedback/GSpeedDial.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const wrappers: VueWrapper[] = []
function mountDial(props: Record<string, unknown> = {}) {
  const wrapper = mount(GSpeedDial, {
    props: { model: [{ label: 'A' }, { label: 'B' }], ...props },
    attachTo: document.body, global: { plugins: [i18n] }
  })
  wrappers.push(wrapper)
  return wrapper
}
afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('GSpeedDial contract regressions', () => {
  it('tooltipOptions 的 focus/position/showDelay/hideDelay 生效，外部关闭和卸载清理计时器', async () => {
    vi.useFakeTimers()
    const wrapper = mountDial({ visible: true, tooltipOptions: {
      event: 'focus', position: 'bottom', showDelay: 40, hideDelay: 60
    } })
    const baselineTimers = vi.getTimerCount() // Vue devtools 自身有 3000ms 计时器。
    const item = wrapper.find('.g-speeddial__item')
    expect(item.attributes('title')).toBeUndefined() // 原生 title 不得绕过 focus/延迟契约。
    await item.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(40)
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
    await item.trigger('focus')
    await vi.advanceTimersByTimeAsync(39)
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    const tooltip = wrapper.find('[role="tooltip"]')
    expect(tooltip.text()).toBe('A')
    expect(tooltip.classes()).toContain('g-speeddial__tooltip--bottom')
    expect(item.attributes('aria-describedby')).toBe(tooltip.attributes('id'))
    await item.trigger('blur')
    await vi.advanceTimersByTimeAsync(59)
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
    await vi.advanceTimersByTimeAsync(1)
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
    await item.trigger('focus')
    await wrapper.setProps({ visible: false })
    await vi.advanceTimersByTimeAsync(100)
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
    await wrapper.setProps({ visible: true })
    await item.trigger('focus')
    wrapper.unmount()
    wrappers.pop()
    expect(vi.getTimerCount()).toBe(baselineTimers)
  })

  it('收起项目不参与 Tab、不执行动作；禁用链接被跳过且键盘循环', async () => {
    const command = vi.fn()
    const wrapper = mountDial({ model: [
      { label: 'disabled', url: '/disabled', disabled: true },
      { label: 'A', command }, { separator: true }, { label: 'B', url: '/b' }
    ] })
    expect(wrapper.findAll('.g-speeddial__item').every(item => item.attributes('tabindex') === '-1')).toBe(true)
    await wrapper.findAll('.g-speeddial__item')[1].trigger('click')
    expect(command).not.toHaveBeenCalled()
    await wrapper.find('.g-speeddial__button').trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    const items = wrapper.findAll('.g-speeddial__item')
    expect(items[0].attributes('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(items[1].element)
    await wrapper.find('.g-speeddial__menu').trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(items[2].element)
    await wrapper.find('.g-speeddial__menu').trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(items[1].element)
    await wrapper.setProps({ disabled: true })
    await items[1].trigger('click')
    expect(command).not.toHaveBeenCalled()
  })

  it('传入 visible 时等待父级接受，外部更新不回声通知', async () => {
    const wrapper = mountDial({ visible: false })
    await wrapper.find('.g-speeddial__button').trigger('click')
    expect(wrapper.emitted('update:visible')).toEqual([[true]])
    expect(wrapper.find('.g-speeddial__button').attributes('aria-expanded')).toBe('false')
    await wrapper.setProps({ visible: true })
    await wrapper.find('.g-speeddial__button').trigger('click')
    expect(wrapper.find('.g-speeddial__button').attributes('aria-expanded')).toBe('true')
    expect(wrapper.emitted('update:visible')).toEqual([[true], [false]])
    await wrapper.setProps({ visible: false })
    expect(wrapper.emitted('update:visible')).toHaveLength(2)
  })
})
