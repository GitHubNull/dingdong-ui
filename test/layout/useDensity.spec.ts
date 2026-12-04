import { mount } from '@vue/test-utils'
import { defineComponent, h, ref, Teleport } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useDensity } from '../../src/composables/useDensity'
import { CONTAINER_DENSITIES, CONTROL_DENSITIES, densityLevelOf, densityTokensOf } from '../../src/components/ui/densityTokens'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const Control = defineComponent({
  props: { density: String },
  setup(props, { slots }) {
    const d = useDensity(() => props.density, 'control', 'test-control')
    return () => h('button', { 'data-level': d.level.value, style: d.densityStyle.value }, slots.default?.())
  }
})
const Container = defineComponent({
  props: { density: String },
  setup(props, { slots }) {
    const d = useDensity(() => props.density, 'container', 'test-container')
    return () => h('section', { 'data-level': d.level.value, 'data-density': d.density.value }, slots.default?.())
  }
})

describe('density contract', () => {
  it('maps all five containers and all seven controls without losing levels', () => {
    expect(CONTAINER_DENSITIES.map(d => densityLevelOf(d, 'container'))).toEqual(['xxs', 'sm', 'md', 'lg', 'xxl'])
    expect(CONTROL_DENSITIES.map(d => densityLevelOf(d, 'control'))).toEqual(CONTROL_DENSITIES)
    expect(CONTROL_DENSITIES.map(d => densityTokensOf(d, 'container')?.gap)).toEqual([2, 4, 4, 8, 12, 12, 16])
    expect(CONTROL_DENSITIES.map(d => densityTokensOf(d, 'control')?.minHeight)).toEqual([24, 28, 32, 36, 40, 44, 48])
    expect(CONTROL_DENSITIES.map(d => densityTokensOf(d, 'control')?.iconSize)).toEqual([12, 14, 16, 20, 24, 28, 32])
  })

  it('rejects invalid or wrong-family runtime values', () => {
    for (const invalid of [null, undefined, '', 'large', 2, {}, 'toString']) {
      expect(densityLevelOf(invalid, 'control')).toBeUndefined()
      expect(densityLevelOf(invalid, 'container')).toBeUndefined()
    }
    expect(densityLevelOf('compact', 'control')).toBeUndefined()
    expect(densityLevelOf('xs', 'container')).toBeUndefined()
  })

  it('has no effective density by default and resets inherited CSS variables', () => {
    const wrapper = mount(Control)
    expect(wrapper.attributes('data-level')).toBeUndefined()
    expect(wrapper.attributes('style')).toContain('--test-control-density-px: initial')
  })

  it('inherits through three levels, maps only the container appearance and keeps xs', () => {
    const wrapper = mount(Control, { props: { density: 'xs' }, slots: {
      default: () => h(Container, {}, { default: () => h(Container, {}, { default: () => h(Control) }) })
    } })
    expect(wrapper.findAll('section').map(e => e.attributes('data-density'))).toEqual(['compact', 'compact'])
    expect(wrapper.findAll('button').map(e => e.attributes('data-level'))).toEqual(['xs', 'xs'])
  })

  it('supports dynamic override, removal and invalid fallback without affecting siblings', async () => {
    const parent = ref('compact')
    const child = ref<string>()
    const wrapper = mount(defineComponent({ setup: () => () => h(Container, { density: parent.value }, {
      default: () => [h(Control, { density: child.value }), h(Control, { density: 'xl' })]
    }) }))
    const levels = () => wrapper.findAll('button').map(e => e.attributes('data-level'))
    expect(levels()).toEqual(['sm', 'xl'])
    child.value = 'xxs'; await wrapper.vm.$nextTick()
    expect(levels()).toEqual(['xxs', 'xl'])
    parent.value = 'loose'; await wrapper.vm.$nextTick()
    expect(levels()).toEqual(['xxs', 'xl'])
    child.value = undefined; await wrapper.vm.$nextTick()
    expect(levels()).toEqual(['xxl', 'xl'])
    child.value = 'invalid'; await wrapper.vm.$nextTick()
    expect(levels()).toEqual(['xxl', 'xl'])
    parent.value = ''; await wrapper.vm.$nextTick()
    expect(levels()).toEqual([undefined, 'xl'])
  })

  it('preserves reactive context across a real Teleport boundary', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    const density = ref<string | undefined>('compact')
    const wrapper = mount(defineComponent({ setup: () => () => h(Container, { density: density.value }, {
      default: () => h(Teleport, { to: target }, h(Control))
    }) }))
    try {
      expect(target.querySelector('button')?.dataset.level).toBe('sm')
      density.value = 'loose'; await wrapper.vm.$nextTick()
      expect(target.querySelector('button')?.dataset.level).toBe('xxl')
      density.value = undefined; await wrapper.vm.$nextTick()
      expect(target.querySelector('button')?.dataset.level).toBeUndefined()
    } finally {
      wrapper.unmount()
      target.remove()
    }
  })

  it('keeps independent root instances isolated', () => {
    const wrapper = mount(defineComponent({ setup: () => () => h('div', [h(Container, { density: 'tight' }, { default: () => h(Control) }), h(Control)]) }))
    expect(wrapper.findAll('button').map(e => e.attributes('data-level'))).toEqual(['xxs', undefined])
  })
})
