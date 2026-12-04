// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useDensity } from '@/composables/useDensity'
import { i18n } from '@/i18n'
import GDataView from '@/components/ui/display/GDataView.vue'
import GOrderList from '@/components/ui/display/GOrderList.vue'
import GPickList from '@/components/ui/display/GPickList.vue'
import GTree from '@/components/ui/display/GTree.vue'
import GOrganizationChart from '@/components/ui/display/GOrganizationChart.vue'
import GVirtualList from '@/components/ui/display/GVirtualList.vue'
import GVirtualScroller from '@/components/ui/display/GVirtualScroller.vue'
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const cases = [
  [GDataView, 'g-dataview', {}],
  [GOrderList, 'g-orderlist', {}],
  [GPickList, 'g-picklist', {}],
  [GTree, 'g-tree', {}],
  [GOrganizationChart, 'g-orgchart', {}],
  [GVirtualList, 'g-virtual-list', { items: [], itemKey: 'id' }],
  [GVirtualScroller, 'g-virtual-scroller', {}]
] as const
const levels = ['tight', 'compact', 'normal', 'relaxed', 'loose']
const px = [4, 8, 16, 24, 32]
const py = [2, 4, 12, 16, 24]
const gap = [2, 4, 8, 12, 16]
for (const [component, ns, props] of cases) {
  describe(`${ns} density contract`, () => {
    it('declares density; five levels, legacy default, reactive inheritance, explicit override and removal', async () => {
      const parent = ref<string>()
      const local = ref<string>()
      const Probe = defineComponent({ setup() {
        const { level } = useDensity(() => undefined, 'control', 'probe')
        return () => h('span', { class: 'probe', 'data-level': level.value })
      } })
      const Host = defineComponent({ setup() {
        useDensity(() => parent.value, 'control', 'host')
        return () => h(component as any, { ...props, density: local.value }, { header: () => h(Probe), default: () => h(Probe) })
      } })
      const wrapper = mount(Host, { global: { plugins: [i18n] } })
      const root = () => wrapper.findComponent(component as any)
      expect(root().props()).toHaveProperty('density')
      expect(root().attributes('density')).toBeUndefined()
      const style = () => root().attributes('style') ?? ''
      expect(style()).toContain(`--${ns}-density-px: initial`)
      for (const [i, level] of levels.entries()) {
        local.value = level
        await wrapper.vm.$nextTick()
        expect(style()).toContain(`--${ns}-density-px: ${px[i]}px`)
        expect(style()).toContain(`--${ns}-density-py: ${py[i]}px`)
        expect(style()).toContain(`--${ns}-density-gap: ${gap[i]}px`)
      }
      parent.value = 'xs'
      local.value = undefined
      await wrapper.vm.$nextTick()
      expect(style()).toContain(`--${ns}-density-px: 8px`)
      if (wrapper.find('.probe').exists()) expect(wrapper.find('.probe').attributes('data-level')).toBe('xs')
      local.value = 'tight'
      await wrapper.vm.$nextTick()
      expect(style()).toContain(`--${ns}-density-px: 4px`)
      parent.value = 'xxl'
      await wrapper.vm.$nextTick()
      expect(style()).toContain(`--${ns}-density-px: 4px`)
      local.value = undefined
      await wrapper.vm.$nextTick()
      expect(style()).toContain(`--${ns}-density-px: 32px`)
      parent.value = undefined
      await wrapper.vm.$nextTick()
      expect(style()).toContain(`--${ns}-density-px: initial`)
      wrapper.unmount()
    })
  })
}
