// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import GColumn from '@/components/ui/display/GColumn.vue'
import GColumnGroup from '@/components/ui/display/GColumnGroup.vue'
import GRow from '@/components/ui/display/GRow.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('列结构公开契约', () => {
  it('ColumnGroup type 动态更新将同一注册结构移动到对应区域', async () => {
    const type = ref<'header' | 'footer'>('header')
    const Host = defineComponent({ setup: () => () => h(GDataTable, { value: [{ name: 'A' }] }, {
      default: () => [
        h(GColumnGroup, { type: type.value }, { default: () => h(GRow, {}, {
          default: () => h(GColumn, { header: 'Grouped', footer: 'Total', style: { padding: '7px' } })
        }) }),
        h(GColumn, { field: 'name', header: 'Name' })
      ]
    }) })
    const wrapper = mount(Host, { global: { plugins: [i18n] } })
    expect(wrapper.find('thead').text()).toBe('Grouped')
    type.value = 'footer'
    await nextTick(); await nextTick()
    expect(wrapper.find('thead').text()).toBe('Name')
    expect(wrapper.find('tfoot').text()).toBe('Total')
    expect((wrapper.find('tfoot td').element as HTMLElement).style.padding).toBe('7px')
    wrapper.unmount()
  })
})
