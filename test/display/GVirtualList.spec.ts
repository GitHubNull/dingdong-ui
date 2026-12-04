// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import GVirtualList from '@/components/ui/display/GVirtualList.vue'
import { useDensity } from '@/composables/useDensity'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const items = Array.from({ length: 100 }, (_, id) => ({ id }))
const levels = ['tight', 'compact', 'normal', 'relaxed', 'loose'] as const
const heights = [32, 44, 64, 76, 100]
function make(props: any = {}) {
  return mount(GVirtualList, { props: { items, itemKey: 'id', height: 200, ...props },
    slots: { row: '<template #row="{ index, rowHeight, rowStyle }"><span :data-index="index" :data-height="rowHeight" :data-geometry="rowStyle?.height" /></template>' } })
}
describe('GVirtualList density geometry', () => {
  it('preserves first visible row on density changes, follows bottom and clamps after shrink', async () => {
    const wrapper = make({ density: 'normal' })
    const el = wrapper.element as HTMLElement
    Object.defineProperty(el, 'clientHeight', { value: 200, configurable: true })
    Object.defineProperty(el, 'scrollHeight', { get: () => items.length * 64, configurable: true })
    el.scrollTop = 640
    await wrapper.trigger('scroll')
    await wrapper.setProps({ density: 'compact' } as any)
    expect(el.scrollTop).toBe(440)
    ;(wrapper.vm as any).scrollToBottom()
    expect(el.scrollTop).toBe(4200)
    await wrapper.setProps({ density: 'loose' } as any)
    expect(el.scrollTop).toBe(9800)
    await wrapper.setProps({ items: items.slice(0, 2) })
    expect(el.scrollTop).toBe(0)
    ;(wrapper.vm as any).scrollToIndex(999)
    expect(el.scrollTop).toBe(0)
    expect(wrapper.findAll('span')).toHaveLength(2)
  })
  it('all five levels share one effective height for row boxes, slots and spacer; default has no wrapper', async () => {
    const wrapper = make()
    expect(wrapper.find('.g-virtual-list__row').exists()).toBe(false)
    expect(wrapper.find('.spacer').attributes('style')).toContain('2600px')
    for (const [index, density] of levels.entries()) {
      await wrapper.setProps({ density } as any)
      expect(wrapper.find('.g-virtual-list__row').attributes('style')).toContain(`height: ${heights[index]}px`)
      expect(wrapper.find('span').attributes('data-height')).toBe(String(heights[index]))
      expect(wrapper.find('span').attributes('data-geometry')).toBe(`${heights[index]}px`)
      expect(wrapper.find('.spacer').attributes('style')).toContain(`${heights[index] * 100}px`)
    }
    await wrapper.setProps({ rowHeight: 26, density: 'loose' } as any)
    expect(wrapper.find('span').attributes('data-height')).toBe('26')
    await wrapper.setProps({ density: undefined } as any)
    expect(wrapper.find('.g-virtual-list__row').exists()).toBe(false)
  })
})
