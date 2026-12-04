// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import GStack from '@/components/ui/layout/GStack.vue'
import GGrid from '@/components/ui/layout/GGrid.vue'
import GPageLayout from '@/components/ui/layout/GPageLayout.vue'
import GViewStack from '@/components/ui/layout/GViewStack.vue'
import GViewStackItem from '@/components/ui/layout/GViewStackItem.vue'
import GSpacer from '@/components/ui/layout/GSpacer.vue'
import GSplitter from '@/components/ui/layout/GSplitter.vue'
import { useDensity } from '@/composables/useDensity'
import type { ContainerDensity, ControlDensity } from '@/components/ui/types/density'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const cases = [
  [GStack, 'g-stack', {}], [GGrid, 'g-grid', {}],
  [GPageLayout, 'g-page-layout', {}], [GViewStack, 'g-view-stack', { modelValue: 'a' }],
  [GViewStackItem, 'g-view-stack-item', { name: 'a' }],
  [GSpacer, 'g-spacer', {}], [GSplitter, 'g-splitter', {}]
] as const
const densities: ContainerDensity[] = ['tight', 'compact', 'normal', 'relaxed', 'loose']
const spaces = [2, 4, 8, 12, 16]

describe('布局密度', () => {
  it('七个组件声明五档并绑定自身变量，无密度保留旧分支', async () => {
    for (const [component, namespace, props] of cases) {
      const wrapper = mount(component as any, { props })
      const style = () => (wrapper.element as HTMLElement).style
      expect(style().getPropertyValue(`--${namespace}-density-gap`)).toBe('initial')
      for (const [index, density] of densities.entries()) {
        await wrapper.setProps({ density })
        expect(wrapper.attributes('density')).toBeUndefined()
        expect(style().getPropertyValue(`--${namespace}-density-gap`)).toBe(`${spaces[index]}px`)
      }
      await wrapper.setProps({ density: undefined })
      expect(style().getPropertyValue(`--${namespace}-density-gap`)).toBe('initial')
      wrapper.unmount()
    }
  })
})
