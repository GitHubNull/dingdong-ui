// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { describe, expect, it, vi } from 'vitest'

import GColumn from '@/components/ui/display/GColumn.vue'
import GColumnGroup from '@/components/ui/display/GColumnGroup.vue'
import GRow from '@/components/ui/display/GRow.vue'
import { createColumnRegistry, G_COLUMN_REGISTRY, groupRows, rowCells, visibleColumns } from '@/components/ui/display/columnRegistry'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

function mountWithRegistry(children: () => any[]) {
  const registry = createColumnRegistry()
  const Host = defineComponent({
    setup() {
      return () => h('div', children())
    }
  })
  const wrapper = mount(Host, {
    global: {
      provide: { [G_COLUMN_REGISTRY as symbol]: registry }
    }
  })
  return { registry, wrapper }
}

describe('GColumn 注册协议', () => {
  it('GColumn 注册列且不渲染 DOM', () => {
    const { registry, wrapper } = mountWithRegistry(() => [
      h(GColumn, { field: 'name', header: 'Name' }),
      h(GColumn, { field: 'age', header: 'Age' })
    ])
    expect(visibleColumns(registry.instances.value)).toHaveLength(2)
    expect(visibleColumns(registry.instances.value).map(c => c.props.header)).toEqual(['Name', 'Age'])
    expect(wrapper.find('div').element.children.length).toBeLessThanOrEqual(2)
  })

  it('hidden 列不进可见列', () => {
    const { registry } = mountWithRegistry(() => [
      h(GColumn, { field: 'name' }),
      h(GColumn, { field: 'secret', hidden: true })
    ])
    expect(visibleColumns(registry.instances.value).map(c => c.props.field)).toEqual(['name'])
  })

  it('卸载时注销列', async () => {
    const registry = createColumnRegistry()
    const show = { value: true }
    const Host = defineComponent({
      setup() {
        return () => h('div', show.value ? [h(GColumn, { field: 'a' })] : [])
      }
    })
    const wrapper = mount(Host, { global: { provide: { [G_COLUMN_REGISTRY as symbol]: registry } } })
    expect(registry.instances.value).toHaveLength(1)
    show.value = false
    await wrapper.vm.$forceUpdate()
    await wrapper.vm.$nextTick()
    expect(registry.instances.value).toHaveLength(0)
  })

  it('GColumnGroup + GRow 登记分组行与组内列', () => {
    const { registry } = mountWithRegistry(() => [
      h(GColumn, { field: 'body1' }),
      h(
        GColumnGroup,
        { type: 'header' },
        {
          default: () => [
            h(GRow, null, { default: () => [h(GColumn, { header: 'Group A', colspan: 2 })] }),
            h(GRow, null, { default: () => [h(GColumn, { header: 'A1' }), h(GColumn, { header: 'A2' })] })
          ]
        }
      )
    ])
    const groups = registry.groups.value
    expect(groups).toHaveLength(1)
    expect(groups[0].type).toBe('header')
    const rows = groupRows(registry.rows.value, groups[0].uid)
    expect(rows).toHaveLength(2)
    expect(rowCells(registry.instances.value, rows[0].uid).map(c => c.props.header)).toEqual(['Group A'])
    expect(rowCells(registry.instances.value, rows[1].uid).map(c => c.props.header)).toEqual(['A1', 'A2'])
    // 组内列不属于表体列
    expect(visibleColumns(registry.instances.value).map(c => c.props.field)).toEqual(['body1'])
  })

  it('registry.reorder 调整列顺序', () => {
    const { registry } = mountWithRegistry(() => [
      h(GColumn, { field: 'a' }),
      h(GColumn, { field: 'b' }),
      h(GColumn, { field: 'c' })
    ])
    const [first, , third] = registry.instances.value
    registry.reorder(third.uid, first.uid)
    expect(visibleColumns(registry.instances.value).map(c => c.props.field)).toEqual(['c', 'a', 'b'])
  })
})
