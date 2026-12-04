// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GSpeedDial from '@/components/ui/feedback/GSpeedDial.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const levels = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const
const sizes = [24, 28, 32, 36, 40, 44, 48]
const gaps = [2, 3, 4, 6, 8, 10, 12]
const model = Array.from({ length: 4 }, (_, i) => ({ label: String(i), icon: 'dd-proxy' }))
const wrappers: ReturnType<typeof mount>[] = []
function mountDial(props: Record<string, unknown> = {}) {
  const wrapper = mount(GSpeedDial, { props: { model, ...props }, global: { plugins: [i18n] } })
  wrappers.push(wrapper)
  return wrapper
}
afterEach(() => wrappers.splice(0).forEach(wrapper => wrapper.unmount()))

describe('GSpeedDial density geometry', () => {
  it.each(levels)('%s 圆/半圆/四分之一圆半径按实际盒与间距避免相邻碰撞', density => {
    const index = levels.indexOf(density), size = sizes[index], gap = gaps[index]
    for (const type of ['circle', 'semi-circle', 'quarter-circle'] as const) {
      const wrapper = mountDial({ density, type, direction: 'up', visible: true })
      // happy-dom 丢弃带 var 的 calc；检查同一 itemStyle 渲染路径输出的实际落点。
      const vm = wrapper.vm as unknown as { itemStyle: (index: number) => { left: string; top: string } }
      const points = model.map((_, i) => {
        const style = vm.itemStyle(i)
        return { x: Number(style.left.match(/^calc\(([-\d.e]+)px/)![1]), y: Number(style.top.match(/^calc\(([-\d.e]+)px/)![1]) }
      })
      for (const point of points) expect(Math.hypot(point.x, point.y)).toBeGreaterThanOrEqual(size + 4 + gap - 1e-8)
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          expect(Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y)).toBeGreaterThanOrEqual(size + gap - 1e-8)
        }
      }
    }
  })

  it.each(levels)('%s 主按钮、动作盒与线性间距七档同步，图标保持旧比例', density => {
    const wrapper = mountDial({ density })
    const style = (wrapper.element as HTMLElement).style
    const index = levels.indexOf(density)
    expect(style.getPropertyValue('--g-speeddial-button-size')).toBe(`${sizes[index] + 8}px`)
    expect(style.getPropertyValue('--g-speeddial-item-size')).toBe(`${sizes[index]}px`)
    expect(style.getPropertyValue('--g-speeddial-gap')).toBe(`${gaps[index]}px`)
    expect(style.getPropertyValue('--g-speed-dial-density-gap')).toBe(`${gaps[index]}px`)
    expect(wrapper.find('.g-speeddial__button svg').attributes('width')).toBe('20')
    expect(wrapper.find('.g-speeddial__item svg').attributes('width')).toBe('18')
    expect(wrapper.attributes('density')).toBeUndefined()
    expect(style.transform).toBe('')
  })
})
