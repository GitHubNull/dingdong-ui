// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import GSpeedDial from '@/components/ui/feedback/GSpeedDial.vue'
import { calculatePointStyle } from '@/components/ui/feedback/speedDialUtils'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const model = [
  { label: 'Copy', icon: 'file-copy-line' },
  { label: 'Edit', icon: 'pencil-line' },
  { label: 'Delete', icon: 'delete-bin-line' }
]

function mountDial(props: Record<string, unknown> = {}, slots: Record<string, any> = {}) {
  return mount(GSpeedDial, {
    props: { model, ...props },
    slots,
    global: { plugins: [i18n] }
  })
}

describe('GSpeedDial', () => {
  it('渲染主按钮与菜单项，默认关闭', () => {
    const wrapper = mountDial()
    const button = wrapper.find('.g-speeddial__button')
    expect(button.attributes('aria-haspopup')).toBe('menu')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(wrapper.findAll('.g-speeddial__item')).toHaveLength(3)
    expect(wrapper.find('.g-speeddial__menu').classes()).not.toContain('g-speeddial__menu--visible')
  })

  it('点击主按钮展开并发 update:visible，再次点击关闭', async () => {
    const wrapper = mountDial()
    await wrapper.find('.g-speeddial__button').trigger('click')
    expect(wrapper.emitted('update:visible')?.[0]).toEqual([true])
    expect(wrapper.find('.g-speeddial__menu').classes()).toContain('g-speeddial__menu--visible')
    expect(wrapper.find('.g-speeddial__button').attributes('aria-expanded')).toBe('true')
    await wrapper.find('.g-speeddial__button').trigger('click')
    expect(wrapper.emitted('update:visible')?.[1]).toEqual([false])
  })

  it('受控 visible 跟随 props', async () => {
    const wrapper = mountDial({ visible: false })
    await wrapper.setProps({ visible: true })
    expect(wrapper.find('.g-speeddial__menu').classes()).toContain('g-speeddial__menu--visible')
  })

  it('item command 执行后收起', async () => {
    const command = vi.fn()
    const wrapper = mountDial({ model: [{ label: 'Go', command }] })
    await wrapper.find('.g-speeddial__button').trigger('click')
    await wrapper.find('.g-speeddial__item').trigger('click')
    expect(command).toHaveBeenCalledTimes(1)
    const visibleEvents = wrapper.emitted('update:visible')!
    expect(visibleEvents[visibleEvents.length - 1]).toEqual([false])
  })

  it('disabled 主按钮不可展开；disabled 项不触发 command', async () => {
    const command = vi.fn()
    const wrapper = mountDial({ disabled: true })
    await wrapper.find('.g-speeddial__button').trigger('click')
    expect(wrapper.emitted('update:visible')).toBeFalsy()

    const wrapper2 = mountDial({ model: [{ label: 'No', command, disabled: true }], visible: true })
    await wrapper2.find('.g-speeddial__item').trigger('click')
    expect(command).not.toHaveBeenCalled()
  })

  it('url 项渲染为链接', () => {
    const wrapper = mountDial({ model: [{ label: 'Site', url: 'https://example.com', target: '_blank' }], visible: true })
    const link = wrapper.find('a.g-speeddial__item')
    expect(link.attributes('href')).toBe('https://example.com')
    expect(link.attributes('target')).toBe('_blank')
  })

  it('mask 显示并点击关闭；hideOnClickOutside=false 时外点不关闭', async () => {
    const wrapper = mountDial({ mask: true, visible: true })
    const mask = wrapper.find('.g-speeddial__mask')
    expect(mask.exists()).toBe(true)
    await mask.trigger('click')
    expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])

    const wrapper2 = mountDial({ visible: true, hideOnClickOutside: false })
    document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    expect(wrapper2.emitted('update:visible')).toBeFalsy()
  })

  it('circle 类型按半径计算落点', () => {
    // happy-dom 的 CSSOM 会丢弃 calc(...var(...)...) 值，DOM 层只能验 delay；
    // 落点公式走纯函数断言（PrimeVue 同款）
    const first = calculatePointStyle(0, 4, 'circle', 'up', 80)
    expect(first.left).toBe('calc(80px + var(--g-speeddial-item-diff-x, 0px))')
    expect(first.top).toBe('calc(0px + var(--g-speeddial-item-diff-y, 0px))')
    const second = calculatePointStyle(1, 4, 'circle', 'up', 80)
    expect(second.left).toMatch(/^calc\(.+px \+ var\(--g-speeddial-item-diff-x, 0px\)\)$/)

    const wrapper = mountDial({ type: 'circle', direction: 'up', radius: 80, visible: true })
    expect(wrapper.find('.g-speeddial').classes()).toContain('g-speeddial--circle')
    const items = wrapper.findAll('.g-speeddial__item')
    expect(items[0].attributes('style')).toContain('transition-delay')
  })

  it('线性类型 direction 类与 transitionDelay 阶梯', () => {
    const wrapper = mountDial({ direction: 'right', transitionDelay: 40, visible: true })
    expect(wrapper.find('.g-speeddial').classes()).toContain('g-speeddial--right')
    const items = wrapper.findAll('.g-speeddial__item')
    expect(items[0].attributes('style')).toContain('transition-delay: 0ms')
    expect(items[1].attributes('style')).toContain('transition-delay: 40ms')
    expect(items[2].attributes('style')).toContain('transition-delay: 80ms')
  })

  it('落点在按钮左侧的项带 --label-left 修饰（标签翻到左侧防遮挡）', () => {
    const fourItems = [
      { label: 'A', icon: 'pencil-line' },
      { label: 'B', icon: 'pencil-line' },
      { label: 'C', icon: 'pencil-line' },
      { label: 'D', icon: 'pencil-line' }
    ]
    // circle 4 项：0°(右) 90°(下) 180°(左) 270°(上) → 仅 180° 项 dx<0
    const circle = mountDial({ model: fourItems, type: 'circle', direction: 'up', radius: 80, visible: true })
    const circleItems = circle.findAll('.g-speeddial__item')
    expect(circleItems[0].classes()).not.toContain('g-speeddial__item--label-left')
    expect(circleItems[1].classes()).not.toContain('g-speeddial__item--label-left')
    expect(circleItems[2].classes()).toContain('g-speeddial__item--label-left')
    expect(circleItems[3].classes()).not.toContain('g-speeddial__item--label-left')
    // 线性菜单不加 --label-left（水平线性标签由 CSS 挂到 item 下方）
    const left = mountDial({ direction: 'left', visible: true })
    for (const item of left.findAll('.g-speeddial__item')) {
      expect(item.classes()).not.toContain('g-speeddial__item--label-left')
    }
    const right = mountDial({ direction: 'right', visible: true })
    for (const item of right.findAll('.g-speeddial__item')) {
      expect(item.classes()).not.toContain('g-speeddial__item--label-left')
    }
    // quarter-circle up-left：θ=0°/30°/60° 三项 dx<0 翻左，θ=90° 正上方项不翻
    const quarter = mountDial({ model: fourItems, type: 'quarter-circle', direction: 'up-left', radius: 80, visible: true })
    const quarterItems = quarter.findAll('.g-speeddial__item')
    expect(quarterItems[0].classes()).toContain('g-speeddial__item--label-left')
    expect(quarterItems[1].classes()).toContain('g-speeddial__item--label-left')
    expect(quarterItems[2].classes()).toContain('g-speeddial__item--label-left')
    expect(quarterItems[3].classes()).not.toContain('g-speeddial__item--label-left')
  })

  it('Esc 关闭并还原焦点到主按钮', async () => {
    const wrapper = mount(GSpeedDial, {
      props: { model, visible: true },
      global: { plugins: [i18n] },
      attachTo: document.body
    })
    ;(wrapper.find('.g-speeddial__button').element as HTMLElement).focus()
    await wrapper.find('.g-speeddial__menu').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])
    expect(document.activeElement).toBe(wrapper.find('.g-speeddial__button').element)
    wrapper.unmount()
  })

  it('#button 与 #item 插槽', () => {
    const wrapper = mountDial(
      { visible: true },
      {
        button: ({ visible }: any) => `B:${visible}`,
        item: ({ item, index }: any) => `I${index}:${item.label}`
      }
    )
    expect(wrapper.find('.g-speeddial__button').text()).toBe('B:true')
    expect(wrapper.findAll('.g-speeddial__item')[0].text()).toBe('I0:Copy')
  })
})

describe('GSpeedDial W6 补齐：tooltipOptions 兜底与 aria-labelledby', () => {
  it('tooltipOptions 提供时 item 带 title 兜底', () => {
    const wrapper = mountDial({ tooltipOptions: { position: 'right' }, visible: true })
    const items = wrapper.findAll('.g-speeddial__item')
    expect(items[0].attributes('title')).toBe('Copy')
    const plain = mountDial({ visible: true })
    expect(plain.findAll('.g-speeddial__item')[0].attributes('title')).toBeUndefined()
  })

  it('ariaLabelledby 绑定到主按钮并取代 aria-label', () => {
    const wrapper = mountDial({ ariaLabelledby: 'lbl-1' })
    const button = wrapper.find('.g-speeddial__button')
    expect(button.attributes('aria-labelledby')).toBe('lbl-1')
    expect(button.attributes('aria-label')).toBeUndefined()
  })
})
