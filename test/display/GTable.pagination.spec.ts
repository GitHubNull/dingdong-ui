// @vitest-environment happy-dom
import { DOMWrapper, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GTable from '@/components/ui/display/GTable.vue'
import GPagination from '@/components/ui/navigation/GPagination.vue'
import GSelect from '@/components/ui/basic/GSelect.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const data = Array.from({ length: 25 }, (_, i) => ({ id: String(i), value: 25 - i }))
const make = (props: Record<string, unknown> = {}, slots = {}) => mount(GTable, {
  props: { columns: [{ key: 'value', title: 'Value', sortable: true }], dataSource: data, pagination: true, ...props },
  slots, global: { plugins: [i18n] }
})
// happy-dom 12 retains ghost entries in .children/querySelectorAll when a keyed node
// moves before Vue's text anchor; childNodes (and serialized DOM) has the correct order.
const rows = (w: ReturnType<typeof make>) => Array.from(w.get('tbody').element.childNodes)
  .filter((node): node is HTMLElement => node.nodeType === 1)
  .map(node => new DOMWrapper(node))
const next = (w: ReturnType<typeof make>) => w.get('.g-pagination__button--next').trigger('click')
const selection = (w: ReturnType<typeof make>) => {
  const events = w.emitted('selection-change')!
  return events[events.length - 1] as [string[], any[]]
}
beforeEach(() => { vi.spyOn(console, 'log').mockImplementation(() => {}) })
afterEach(() => { vi.restoreAllMocks() })

describe('GTable pagination contract', () => {
  it('先全量排序再切片，排序保留当前页，所有行事件/槽/行号共享全局0基 index', async () => {
    const w = make({ showRowNumber: true }, { 'cell-value': ({ value, index }: any) => `${value}@${index}` })
    await next(w)
    await w.get('th[data-column="value"]').trigger('click')
    expect(rows(w)[0].text()).toBe('1111@10')
    await rows(w)[0].trigger('click')
    await rows(w)[0].trigger('dblclick')
    await rows(w)[0].trigger('contextmenu')
    const clickEvent = w.emitted('row-click')![0]
    expect(clickEvent.slice(0, 2)).toEqual([data[14], 10])
    expect(clickEvent[2]).toBeInstanceOf(MouseEvent)
    expect(w.emitted('row-dblclick')).toEqual([[data[14], 10]])
    expect(w.emitted('row-right-click')![0].slice(0, 2)).toEqual([data[14], 10])
    expect(w.emitted('sort-change')).toEqual([['value', 'asc']])
    expect(w.emitted('page-change')).toEqual([[2, 10]])
    await w.setProps({ rowNumberStart: 0 })
    expect(rows(w)[0].get('.g-table__cell--row-number').text()).toBe('0')
    expect(rows(w)[1].get('.g-table__cell--row-number').text()).toBe('1')
  })

  it('缺失 rowKey 回退源索引在排序前固定，映射变化只清理受影响的回退选择', async () => {
    const a = { value: 3 }, b = { value: 1 }, c = { id: 'stable', value: 2 }
    const w = make({ dataSource: [a, b, c], rowSelection: true, pagination: false })
    await w.get('th[data-column="value"]').trigger('click')
    expect(rows(w).map(row => row.text())).toEqual(['1', '2', '3'])
    await rows(w)[0].get('input').setValue(true)
    expect(selection(w)).toEqual([['1'], [b]])
    await rows(w)[1].get('input').setValue(true)
    await w.setProps({ dataSource: [b, a, c] })
    expect(selection(w)).toEqual([['stable'], [c]])
    expect((rows(w)[0].get('input').element as HTMLInputElement).checked).toBe(false)
  })

  it('源数据无效条目过滤前确定 fallback 索引，总计只含有效记录', async () => {
    const row = { value: 1 }
    const w = make({ dataSource: [null, row, undefined, 1], rowSelection: true })
    await rows(w)[0].get('input').setValue(true)
    expect(selection(w)).toEqual([['1'], [row]])
    expect(w.getComponent(GPagination).props('total')).toBe(1)
  })

  it('跨页全选保留其他页键，取消仅移除当前页，删除数据清除失效键', async () => {
    const w = make({ rowSelection: true })
    await w.get('thead input').setValue(true)
    await next(w)
    expect((w.get('thead input').element as HTMLInputElement).checked).toBe(false)
    expect((w.get('thead input').element as HTMLInputElement).indeterminate).toBe(false)
    await rows(w)[0].get('input').setValue(true)
    expect((w.get('thead input').element as HTMLInputElement).indeterminate).toBe(true)
    await w.get('thead input').setValue(true)
    expect(selection(w)[0]).toHaveLength(20)
    await w.get('thead input').setValue(false)
    expect(selection(w)[0]).toEqual(data.slice(0, 10).map(r => r.id))
    await w.setProps({ dataSource: data.slice(1) })
    expect(selection(w)[0]).toEqual(data.slice(1, 10).map(r => r.id))
    expect(w.emitted('select-all')).toEqual([[true], [true], [false]])
  })

  it('current/pageSize 各自受控：拒绝不分叉，接受回写无额外通知', async () => {
    const w = make({ current: 1, pageSize: 10 })
    await next(w)
    expect(rows(w)[0].text()).toBe('25')
    expect(w.emitted('page-change')).toEqual([[2, 10]])
    await w.setProps({ current: 2 })
    expect(rows(w)[0].text()).toBe('15')
    expect(w.emitted('page-change')).toHaveLength(1)
    w.getComponent(GSelect).vm.$emit('update:modelValue', 20)
    await w.vm.$nextTick()
    expect(rows(w)).toHaveLength(10)
    expect(w.emitted('update:pageSize')).toEqual([[20]])
    expect(w.emitted('page-change')).toEqual([[2, 10], [2, 20]])
    await w.setProps({ pageSize: 20 })
    expect(rows(w)).toHaveLength(5)
    expect(w.emitted('page-change')).toHaveLength(2)
  })

  it('未受控 pageSize 更改夹紧末页，每次仅一次事务；缩减及空集静默夹紧', async () => {
    const w = make()
    await next(w)
    await next(w)
    w.getComponent(GSelect).vm.$emit('update:modelValue', 20)
    await w.vm.$nextTick()
    expect(rows(w)[0].text()).toBe('5')
    expect(w.emitted('page-change')).toEqual([[2, 10], [3, 10], [2, 20]])
    expect(w.emitted('update:pageSize')).toEqual([[20]])
    await w.setProps({ dataSource: data.slice(0, 1) })
    expect(w.getComponent(GPagination).props('current')).toBe(1)
    await w.setProps({ dataSource: [] })
    expect(w.getComponent(GPagination).props('current')).toBe(1)
    expect(w.get('.g-pagination__total').text()).toContain('0-0')
    expect(w.emitted('page-change')).toHaveLength(3)
  })

  it('remote 不二次 slice/排序，保留外页键，只报告现有记录；loading空页不抹 total', async () => {
    const w = make({ paginationMode: 'remote', total: 100, current: 3, dataSource: data.slice(0, 3), rowSelection: true,
      selectedRowKeys: ['elsewhere'], showRowNumber: true })
    expect(rows(w)).toHaveLength(3)
    expect(rows(w)[0].get('.g-table__cell--row-number').text()).toBe('21')
    await w.get('th[data-column="value"]').trigger('click')
    expect(rows(w)[0].text()).toBe('2125')
    expect(w.emitted('sort-change')).toEqual([['value', 'asc']])
    await w.get('thead input').setValue(true)
    expect(selection(w)).toEqual([['elsewhere', '0', '1', '2'], data.slice(0, 3)])
    await rows(w)[1].trigger('click')
    const remoteClick = w.emitted('row-click')![0]
    expect(remoteClick.slice(0, 2)).toEqual([data[1], 21])
    expect(remoteClick[2]).toBeInstanceOf(MouseEvent)
    await next(w)
    expect(w.emitted('page-change')).toEqual([[4, 10]])
    await w.setProps({ dataSource: [], loading: true })
    expect(w.getComponent(GPagination).props('total')).toBe(100)
    expect(w.getComponent(GPagination).props('current')).toBe(3)
    await w.setProps({ dataSource: data.slice(3, 5), current: 4, loading: false })
    await rows(w)[0].get('input').setValue(true)
    expect(selection(w)).toEqual([['elsewhere', '0', '1', '2', '3'], [data[3]]])
  })

  it('remote 缺失显式total/稳定唯一key时报告契约错误，不猜数据长度', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const w = make({ paginationMode: 'remote', dataSource: [{ value: 1 }, { value: 2 }] })
    expect(warn.mock.calls.flat().join(' ')).toContain('total')
    expect(warn.mock.calls.flat().join(' ')).toContain('rowKey')
    expect(w.getComponent(GPagination).props('total')).toBe(0)
  })
})
