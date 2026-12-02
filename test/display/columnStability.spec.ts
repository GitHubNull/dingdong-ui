// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import GColumn from '@/components/ui/display/GColumn.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import GTreeTable from '@/components/ui/display/GTreeTable.vue'
import { stabilizeColumnAttrs } from '@/components/ui/display/columnRegistry'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const rows = [
  { id: 1, name: 'Bamboo', price: 65 },
  { id: 2, name: 'Watch', price: 12 }
]

afterEach(() => {
  vi.restoreAllMocks()
})

describe('GColumn 属性稳定层', () => {
  it('动态 :style 内联对象重复渲染不产生递归刷新', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const width = ref('9rem')
    const columns = [
      { field: 'name', header: '名称' },
      { field: 'price', header: '价格' }
    ]
    // 每次渲染都生成新的 style 对象引用（与 v-for 动态列演示同构）
    const Host = defineComponent({
      setup() {
        return () =>
          h(GDataTable, { value: rows, dataKey: 'id' }, {
            default: () =>
              columns.map(column =>
                h(GColumn, {
                  key: column.field,
                  field: column.field,
                  header: column.header,
                  sortable: true,
                  style: { minWidth: width.value }
                })
              )
          })
      }
    })
    const wrapper = mount(Host, { global: { plugins: [i18n] } })
    for (let index = 0; index < 3; index += 1) {
      await nextTick()
    }
    await wrapper.findAll('th')[0].trigger('click')
    for (let index = 0; index < 6; index += 1) {
      await nextTick()
    }
    width.value = '11rem'
    for (let index = 0; index < 3; index += 1) {
      await nextTick()
    }
    const messages = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map(args => args.map(String).join(' '))
    expect(messages.some(message => /recursive/i.test(message))).toBe(false)
    expect(wrapper.findAll('th')).toHaveLength(2)
    expect(wrapper.find('th').attributes('style')).toContain('min-width: 11rem')
  })

  it('GTreeTable 的动态 :style 列同样不递归刷新', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const treeRows = [
      { key: 'n1', name: 'Folder', size: '10MB', children: [{ key: 'n1-1', name: 'Doc', size: '1MB' }] }
    ]
    const expandedKeys = ref<Record<string, boolean>>({ n1: true })
    const columns = [
      { field: 'name', header: '名称', width: '17rem' },
      { field: 'size', header: '大小', width: '9rem' }
    ]
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            GTreeTable,
            { value: treeRows, expandedKeys: expandedKeys.value, 'onUpdate:expandedKeys': (keys: any) => (expandedKeys.value = keys) },
            {
              default: () =>
                columns.map(column =>
                  h(GColumn, { key: column.field, field: column.field, header: column.header, style: { minWidth: column.width } })
                )
            }
          )
      }
    })
    const wrapper = mount(Host, { global: { plugins: [i18n] } })
    for (let index = 0; index < 4; index += 1) {
      await nextTick()
    }
    const messages = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map(args => args.map(String).join(' '))
    expect(messages.some(message => /recursive/i.test(message))).toBe(false)
    expect(wrapper.findAll('th').length).toBeGreaterThan(0)
  })

  it('内容真正变化时属性更新仍传播到表头', async () => {
    const title = ref('旧标题')
    const Host = defineComponent({
      setup() {
        return () =>
          h(GDataTable, { value: rows, dataKey: 'id' }, {
            default: () => [
              h(GColumn, { field: 'name', header: title.value }),
              h(GColumn, { field: 'price', header: '价格' })
            ]
          })
      }
    })
    const wrapper = mount(Host, { global: { plugins: [i18n] } })
    expect(wrapper.findAll('th')[0].text()).toContain('旧标题')
    title.value = '新标题'
    await nextTick()
    await nextTick()
    expect(wrapper.findAll('th')[0].text()).toContain('新标题')
  })

  it('稳定层吸收语义相等的新引用，仅内容变化才触发', async () => {
    const { effectScope, reactive, watchEffect } = await import('vue')
    const attrs = reactive<Record<string, unknown>>({ style: { minWidth: '9rem' }, header: '名称' })
    const stable = stabilizeColumnAttrs(attrs)
    let changes = 0
    const scope = effectScope()
    scope.run(() => {
      watchEffect(() => {
        void stable.style
        void stable.header
        changes += 1
      })
    })
    await nextTick()
    const baseline = changes
    attrs.style = { minWidth: '9rem' }
    attrs.header = '名称'
    await nextTick()
    expect(changes).toBe(baseline)
    attrs.style = { minWidth: '12rem' }
    await nextTick()
    expect(changes).toBeGreaterThan(baseline)
    scope.stop()
  })
})
