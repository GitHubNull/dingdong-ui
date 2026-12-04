import { mount } from '@vue/test-utils'
import { defineComponent, h, ref, type Component } from 'vue'
import { describe, expect, it } from 'vitest'
import { i18n } from '../../src/i18n'
import { useDensity } from '../../src/composables/useDensity'
import { CONTAINER_DENSITIES, CONTROL_DENSITIES, densityLevelOf, densityTokensOf } from '../../src/components/ui/densityTokens'

const Boundary = defineComponent({
  props: { density: String },
  setup(props, { slots }) {
    useDensity(() => props.density, 'control', 'test-boundary')
    return () => h('section', slots.default?.())
  }
})

export function densityCases(component: Component, namespace: string, source: string,
  props: Record<string, unknown> = {}, kind: 'control' | 'container' = 'control') {
  describe(`${namespace} density`, () => {
    const mountOne = (extra = {}) => mount(component as any, {
      props: { ...props, ...extra }, global: { plugins: [i18n] }
    })
    it('declares density without changing the default appearance or forwarding a DOM density attribute', () => {
      const w = mountOne()
      expect(w.attributes('data-density')).toBeUndefined()
      expect(w.attributes('style')).toContain(`--${namespace}-density-px: initial`)
      expect(w.attributes('density')).toBeUndefined()
      expect(source).toContain('scoped')
      w.unmount()
    })
    it('binds every legal level and consumes the spacing tokens in scoped CSS', () => {
      for (const density of kind === 'control' ? CONTROL_DENSITIES : CONTAINER_DENSITIES) {
        const w = mountOne({ density })
        const tokens = densityTokensOf(densityLevelOf(density, kind), kind)!
        expect(w.attributes('data-density')).toBe(density)
        expect(w.attributes('density')).toBeUndefined()
        expect(w.attributes('style')).toContain(`--${namespace}-density-px: ${tokens.px}px`)
        expect(w.attributes('style')).toContain(`--${namespace}-density-gap: ${tokens.gap}px`)
        expect(source).toMatch(new RegExp(`gap:\\s*var\\(--${namespace}-density-gap`))
        if (kind === 'control') {
          expect(source).toMatch(new RegExp(`min-height:\\s*var\\(--${namespace}-density-min-height`))
        }
        w.unmount()
      }
    })
    it('inherits dynamically, overrides locally, and restores inheritance and the default when removed', async () => {
      const parent = ref<string | undefined>('xs')
      const local = ref<string | undefined>()
      const w = mount(defineComponent({ setup: () => () => h(Boundary, { density: parent.value }, {
        default: () => h(component, { ...props, density: local.value })
      }) }), { global: { plugins: [i18n] } })
      const child = () => w.findComponent(component)
      expect(child().attributes('data-density')).toBe(kind === 'control' ? 'xs' : 'compact')
      local.value = kind === 'control' ? 'xl' : 'relaxed'
      await w.vm.$nextTick()
      expect(child().attributes('data-density')).toBe(local.value)
      parent.value = 'xxs'
      await w.vm.$nextTick()
      expect(child().attributes('data-density')).toBe(local.value)
      local.value = undefined
      await w.vm.$nextTick()
      expect(child().attributes('data-density')).toBe(kind === 'control' ? 'xxs' : 'tight')
      parent.value = undefined
      await w.vm.$nextTick()
      expect(child().attributes('data-density')).toBeUndefined()
      expect(child().attributes('style')).toContain(`--${namespace}-density-px: initial`)
      w.unmount()
    })
    it('preserves caller class and exact inline spacing', () => {
      const w = mountOne({ density: kind === 'control' ? 'xxl' : 'loose', class: 'caller', style: { padding: '0px', gap: '0px' } })
      expect(w.classes()).toContain('caller')
      expect(w.attributes('style')).toContain('padding: 0px')
      expect(w.attributes('style')).toContain('gap: 0px')
      w.unmount()
    })
  })
}
