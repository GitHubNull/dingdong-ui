// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { useDensity } from '@/composables/useDensity'
import type { ControlDensity } from '@/components/ui/types/density'
import { describe, expect, it, vi } from 'vitest'

import DdIcon from '@/components/ui/icon/DdIcon.vue'
import { ddIconComponent } from '@/components/ui/icon/ddIconComponent'
import {
  DD_ICON_INNER,
  DD_ICON_NAMES,
  DD_ICON_NAME_SET,
  DD_ICON_SOLID_INNER,
  isDdIconName
} from '@/components/ui/icon/ddIconRegistry'
import { DD_ICON_NAMES_NAV } from '@/components/ui/icon/ddIconNamesNav'
import { DD_ICON_NAMES_PLUGIN } from '@/components/ui/icon/ddIconNamesPlugin'
import { DD_ICON_NAMES_DOMAIN } from '@/components/ui/icon/ddIconNamesDomain'
import { DD_ICON_NAMES_STATE } from '@/components/ui/icon/ddIconNamesState'
import { DD_ICON_NAMES_UI } from '@/components/ui/icon/ddIconNamesUi'
import { DD_ICON_NAMES_SECURITY } from '@/components/ui/icon/ddIconNamesSecurity'
import { DD_ICON_NAMES_NETWORK } from '@/components/ui/icon/ddIconNamesNetwork'
import { DD_ICON_NAMES_CODEC } from '@/components/ui/icon/ddIconNamesCodec'
import { DD_ICON_NAMES_WIDGET } from '@/components/ui/icon/ddIconNamesWidget'
import { DD_ICON_NAMES_PLATFORM } from '@/components/ui/icon/ddIconNamesPlatform'

// 兼容旧版 Vitest 在 Node 24 + happy-dom 下对 Vue CJS 命名导出的加载。
vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('DdIcon 注册表', () => {
  it('联合类型由十类清单组装且全局唯一（365 个）', () => {
    const all = [
      ...DD_ICON_NAMES_NAV,
      ...DD_ICON_NAMES_PLUGIN,
      ...DD_ICON_NAMES_DOMAIN,
      ...DD_ICON_NAMES_STATE,
      ...DD_ICON_NAMES_UI,
      ...DD_ICON_NAMES_SECURITY,
      ...DD_ICON_NAMES_NETWORK,
      ...DD_ICON_NAMES_CODEC,
      ...DD_ICON_NAMES_WIDGET,
      ...DD_ICON_NAMES_PLATFORM
    ]
    expect(DD_ICON_NAMES).toHaveLength(365)
    expect([...DD_ICON_NAMES]).toEqual(all)
    expect(new Set(all).size).toBe(all.length)
  })

  it('每个登记名称都有 SVG 内层片段，且片段不含外层 svg 标签', () => {
    for (const name of DD_ICON_NAMES) {
      const inner = DD_ICON_INNER[name]
      expect(inner, name).toBeTruthy()
      expect(inner, name).not.toContain('<svg')
      expect(inner, name).not.toContain('</svg>')
    }
  })

  it('每个 SVG 片段都继承根描边属性（不内联颜色）', () => {
    for (const name of DD_ICON_NAMES) {
      const inner = DD_ICON_INNER[name]!
      expect(inner, name).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
      expect(inner, name).not.toMatch(/rgb(a)?\(/)
    }
  })

  it('实心变体与线性变体名称一一对应', () => {
    for (const name of DD_ICON_NAMES) {
      const solid = DD_ICON_SOLID_INNER[name]
      expect(solid, name).toBeTruthy()
      expect(solid, name).not.toContain('<svg')
      expect(solid, name).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
      expect(solid, name).not.toMatch(/rgb(a)?\(/)
    }
    expect(Object.keys(DD_ICON_SOLID_INNER)).toHaveLength(DD_ICON_NAMES.length)
  })

  it('isDdIconName 只认登记名称', () => {
    expect(isDdIconName(DD_ICON_NAMES_NAV[0])).toBe(true)
    expect(isDdIconName('dd-not-exist')).toBe(false)
    expect(isDdIconName('RiSearchLine')).toBe(false)
    expect(DD_ICON_NAME_SET.size).toBe(DD_ICON_NAMES.length)
  })
})

describe('DdIcon 组件', () => {
  it('按名称渲染 24px 内联 SVG', () => {
    const wrapper = mount(DdIcon, { props: { name: 'dd-proxy' } })
    const svg = wrapper.find('svg')
    expect(svg.exists()).toBe(true)
    expect(svg.attributes('viewBox')).toBe('0 0 24 24')
    expect(svg.attributes('width')).toBe('24')
    // 源文件根属性在剥壳后由组件根 svg 继承（缺失会导致图标不可见）
    expect(svg.attributes('stroke')).toBe('currentColor')
    expect(svg.attributes('stroke-width')).toBe('1.5')
    expect(svg.attributes('stroke-linecap')).toBe('round')
    expect(svg.find('path').exists()).toBe(true)
  })

  it('支持自定义尺寸', () => {
    const wrapper = mount(DdIcon, { props: { name: 'dd-intruder', size: 16 } })
    const svg = wrapper.find('svg')
    expect(svg.attributes('width')).toBe('16')
    expect(svg.attributes('height')).toBe('16')
  })

  it('未知名称渲染空 SVG 不抛错', () => {
    const wrapper = mount(DdIcon, { props: { name: 'dd-proxy' as never } })
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('variant=solid 渲染实心根（fill 继承自组件根 svg）', () => {
    const wrapper = mount(DdIcon, { props: { name: 'dd-proxy', variant: 'solid' } })
    const svg = wrapper.find('svg.dd-icon--solid')
    expect(svg.exists()).toBe(true)
    expect(svg.attributes('fill')).toBe('currentColor')
    expect(svg.attributes('stroke')).toBeUndefined()
    expect(svg.find('path').exists()).toBe(true)
  })
})

describe('DdIcon density', () => {
  it.each(['line', 'solid'] as const)('%s 两分支七档图形尺寸、精确 size 与动态继承', async variant => {
    const inherited = ref<ControlDensity>()
    const local = ref<ControlDensity>()
    const size = ref<number | string>()
    const Host = defineComponent({
      setup() {
        useDensity(() => inherited.value, 'control', 'test-icon')
        return () => h(DdIcon, {
          name: 'dd-proxy', variant, density: local.value, size: size.value,
          class: 'custom-icon', style: { color: 'red' }, 'data-icon': 'kept'
        })
      }
    })
    const wrapper = mount(Host)
    const svg = () => wrapper.find('svg')
    expect(svg().attributes('width')).toBe('24')
    for (const [index, density] of (['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const).entries()) {
      inherited.value = density
      await wrapper.vm.$nextTick()
      const expected = String([12, 14, 16, 20, 24, 28, 32][index])
      expect(svg().attributes('width')).toBe(expected)
      expect(svg().attributes('height')).toBe(expected)
      expect(svg().attributes('density')).toBeUndefined()
    }
    local.value = 'xs'
    await wrapper.vm.$nextTick()
    expect(svg().attributes('width')).toBe('14')
    for (const exact of [24, 0, '2em']) {
      size.value = exact
      await wrapper.vm.$nextTick()
      expect(svg().attributes('width')).toBe(String(exact))
    }
    size.value = undefined
    local.value = undefined
    await wrapper.vm.$nextTick()
    expect(svg().attributes('width')).toBe('32')
    inherited.value = undefined
    await wrapper.vm.$nextTick()
    expect(svg().attributes('width')).toBe('24')
    expect(svg().classes()).toContain('custom-icon')
    expect(svg().attributes('style')).toContain('color: red')
    expect(svg().attributes('data-icon')).toBe('kept')
    wrapper.unmount()
  })
})

describe('ddIconComponent 包装组件', () => {
  it('透传 size/class 并渲染同名图标', () => {
    const wrapper = mount(ddIconComponent('dd-settings'), {
      attrs: { size: '18', class: 'menu-icon' }
    })
    const svg = wrapper.find('svg.dd-icon')
    expect(svg.exists()).toBe(true)
    expect(svg.attributes('width')).toBe('18')
    expect(svg.classes()).toContain('menu-icon')
  })

  it('同一名称返回缓存组件实例', () => {
    expect(ddIconComponent('dd-shield')).toBe(ddIconComponent('dd-shield'))
  })
})
