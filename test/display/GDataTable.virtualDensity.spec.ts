// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import GColumn from '@/components/ui/display/GColumn.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const value = Array.from({ length: 100 }, (_, id) => ({ id, name: `Item ${id}` }))
function table(props: Record<string, unknown> = {}) {
  return mount(GDataTable, {
    props: { value, dataKey: 'id', scrollable: true, showHeaders: false, scrollHeight: '200px', ...props },
    slots: { default: () => h(GColumn, { field: 'name' }) },
    global: { plugins: [i18n] }
  })
}
async function scroll(wrapper: ReturnType<typeof table>, top: number) {
  const el = wrapper.find('.g-datatable__scroll').element as HTMLElement
  Object.defineProperty(el, 'clientHeight', { value: 200, configurable: true })
  el.scrollTop = top
  await wrapper.find('.g-datatable__scroll').trigger('scroll')
  await nextTick()
  return el
}

describe('DataTable 固定虚拟步长', () => {
  it('密度五档步长同时驱动行盒、scrollToIndex，切档保首行、跟底与夹紧', async () => {
    const wrapper = table({ density: 'tight', showGridlines: true, virtualScrollerOptions: { numToleratedItems: 0 } })
    const sizes = [32, 44, 64, 76, 100]
    const densities = ['tight', 'compact', 'normal', 'relaxed', 'loose']
    const el = await scroll(wrapper, 320)
    for (let i = 0; i < sizes.length; i++) {
      await wrapper.setProps({ density: densities[i] as any })
      expect(wrapper.find('.g-datatable__row').text()).toBe('Item 10')
      expect(el.scrollTop).toBe(sizes[i] * 10)
      const box = wrapper.find('.g-datatable__virtual-cell-content').element as HTMLElement
      expect(box.style.height).toBe(`${sizes[i]}px`)
      expect(box.style.boxSizing).toBe('border-box')
      expect(box.style.overflow).not.toBe('hidden')
      expect((wrapper.find('.g-datatable__cell').element as HTMLElement).style.padding).toBe('0px')
    }
    ;(wrapper.vm as any).scrollToIndex(95)
    await nextTick()
    expect(el.scrollTop).toBe(9500)
    await scroll(wrapper, 9800)
    await wrapper.setProps({ density: 'compact' })
    expect(el.scrollTop).toBe(4200)
    await wrapper.setProps({ value: value.slice(0, 5) })
    expect(el.scrollTop).toBe(20)
    await wrapper.setProps({ virtualScrollerOptions: { itemSize: 80, numToleratedItems: 0 } })
    const box = wrapper.find('.g-datatable__virtual-cell-content').element as HTMLElement
    expect(box.style.height).toBe('80px')
    wrapper.unmount()
  })
  it('不等 tuple [height,width] 必须以第 0 项为行高', async () => {
    const wrapper = table({ virtualScrollerOptions: { itemSize: [40, 120], numToleratedItems: 0 } })
    await scroll(wrapper, 400)
    expect(wrapper.find('.g-datatable__row').text()).toBe('Item 10')
    expect((wrapper.find('.g-datatable__spacer-row td').element as HTMLElement).style.height).toBe('400px')
    wrapper.unmount()
  })
})
