// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { i18n } from '@/i18n'
import { useDensity } from '@/composables/useDensity'
import GRadialMenu from '@/components/ui/feedback/GRadialMenu.vue'
import RadialMenuRing from '@/components/ui/feedback/RadialMenuRing.vue'
import type { ControlDensity } from '@/components/ui/types/density'
import { anchorStyle, fitStyle, mountMenu, openAt, track } from './radialMenuTestUtils'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const levels = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const
const boxes = [24, 28, 32, 36, 40, 44, 48]
const gaps = [2, 3, 4, 6, 8, 10, 12]

describe('GRadialMenu density geometry', () => {
  it('精确旧默认值与零 gap 优先，移除数值及 density 恢复对应分支', async () => {
    const wrapper = mountMenu({ density: 'xxs', hubRadius: 44, ringWidth: 56, ringGap: 2 })
    await openAt(wrapper)
    expect(fitStyle(wrapper).width).toBe('204px')
    await wrapper.setProps({ ringGap: 0 })
    expect(fitStyle(wrapper).width).toBe('200px')
    await wrapper.setProps({ hubRadius: undefined, ringWidth: undefined, ringGap: undefined })
    expect(fitStyle(wrapper).width).toBe('108px')
    await wrapper.setProps({ density: undefined })
    expect(fitStyle(wrapper).width).toBe('204px')
  })

  it('真实 Teleport 继承、覆盖和动态移除密度，不丢根 attrs', async () => {
    const inherited = ref<ControlDensity | undefined>('xs')
    const local = ref<ControlDensity>()
    const Host = defineComponent({ setup() {
      useDensity(() => inherited.value, 'control', 'host')
      return () => h(GRadialMenu, {
        items: [{ label: 'A' }], visible: true, density: local.value,
        class: 'custom-root', style: { color: 'red' }, 'data-test': 'kept'
      })
    } })
    const wrapper = track(mount(Host, { global: { plugins: [i18n] }, attachTo: document.body }))
    await nextTick()
    const anchor = () => document.querySelector<HTMLElement>('.g-radial-menu__anchor')!
    expect(anchor().style.getPropertyValue('--g-radial-menu-density-gap')).toBe('3px')
    local.value = 'xxl'
    await nextTick()
    expect(anchor().style.getPropertyValue('--g-radial-menu-density-gap')).toBe('12px')
    local.value = undefined
    inherited.value = 'sm'
    await nextTick()
    expect(anchor().style.getPropertyValue('--g-radial-menu-density-gap')).toBe('4px')
    inherited.value = undefined
    await nextTick()
    expect(anchor().style.getPropertyValue('--g-radial-menu-density-gap')).toBe('initial')
    expect(document.querySelector<HTMLElement>('.g-radial-menu__fit')!.style.width).toBe('204px')
    expect(wrapper.find('.g-radial-menu').classes()).toContain('custom-root')
    expect(wrapper.find('.g-radial-menu').attributes('style')).toContain('color: red')
    expect(wrapper.find('.g-radial-menu').attributes('data-test')).toBe('kept')
  })

  it.each(levels)('%s hub、子环路径、直径和碰撞中心共用有效几何且不缩字体', async density => {
    const index = levels.indexOf(density)
    const hub = boxes[index], gap = gaps[index], width = hub + 2 * gap
    const wrapper = mountMenu({ density })
    await openAt(wrapper, 0, 0)
    expect(wrapper.find('.g-radial-menu__hub').attributes('style')).toContain(`width: ${hub * 2}px`)
    expect(fitStyle(wrapper).width).toBe(`${2 * (hub + gap + width)}px`)
    expect(fitStyle(wrapper).transform).toBe('scale(1)')
    expect(anchorStyle(wrapper).left).toBe(`${hub + gap + width + 8}px`)
    expect(anchorStyle(wrapper).getPropertyValue('--g-radial-menu-density-gap')).toBe(`${gap}px`)
    expect(wrapper.find('.g-radial-sector__icon svg').attributes('width')).toBe('20')
    await wrapper.find('[data-radial-sector="1-0"]').trigger('mouseenter')
    expect(wrapper.find('.g-radial-menu__hub-label').classes()).toContain('text-xs')
    await wrapper.find('[data-radial-sector="1-0"]').trigger('click')
    const rings = wrapper.findAllComponents(RadialMenuRing)
    // 既有几何：第一环贴 hub，ringGap 留在环间及菜单外缘。
    expect(rings[1].props('innerRadius')).toBe(hub + width + gap)
    expect(rings[1].props('outerRadius')).toBe(hub + 2 * width + gap)
    expect(rings[1].find('svg').attributes('viewBox')).toBe(`0 0 ${2 * (hub + 2 * (width + gap))} ${2 * (hub + 2 * (width + gap))}`)
  })
})
