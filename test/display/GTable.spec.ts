// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GTable from '@/components/ui/display/GTable.vue'
import GPagination from '@/components/ui/navigation/GPagination.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const data = Array.from({ length: 23 }, (_, i) => ({ id: String(i + 1), name: `row-${i + 1}` }))
const columns = [{ key: 'name', title: 'Name', sortable: true }]
const make = (props: Record<string, unknown> = {}, slots = {}) => mount(GTable, {
  props: { columns, dataSource: data, ...props }, slots, global: { plugins: [i18n] }
})
const rows = (w: ReturnType<typeof make>) => w.findAll('tbody tr')

beforeEach(() => { vi.spyOn(console, 'log').mockImplementation(() => {}) })
afterEach(() => { vi.restoreAllMocks() })

describe('GTable defect reproductions', () => {
  it('pagination=true 默认10条且通过真实分页器翻到下一页，一次事务', async () => {
    const w = make({ pagination: true })
    expect(rows(w)).toHaveLength(10)
    await w.get('.g-pagination__button--next').trigger('click')
    expect(rows(w)[0].text()).toBe('row-11')
    expect(w.emitted('update:current')).toEqual([[2]])
    expect(w.emitted('page-change')).toEqual([[2, 10]])
  })

  it('footer 使用真实选择数', async () => {
    const w = make({ rowSelection: true, pagination: true })
    await rows(w)[0].get('input').setValue(true)
    expect(w.get('.g-table__info').text()).toContain('1')
  })

  it('全选触发 select-all，且只选择当前页', async () => {
    const w = make({ rowSelection: true, pagination: true })
    await w.get('thead input').setValue(true)
    expect(w.emitted('select-all')).toEqual([[true]])
    expect(w.emitted('selection-change')?.[0]?.[0]).toEqual(data.slice(0, 10).map(x => x.id))
  })

  it('hoverable=false 不再强制行 hover', () => {
    const w = make({ hoverable: false })
    expect(rows(w)[0].classes()).not.toContain('hover:bg-gray-50')
  })

  it('loading 呈现 busy 状态及加载指示，不显示空态或接受选择', async () => {
    const w = make({ loading: true, rowSelection: true })
    expect(w.attributes('aria-busy')).toBe('true')
    expect(w.find('[role="status"]').exists()).toBe(true)
    await rows(w)[0].get('input').setValue(true)
    expect(w.emitted('selection-change')).toBeUndefined()
    await w.setProps({ dataSource: [] })
    expect(w.find('.g-table__empty').exists()).toBe(false)
  })

  it('选择不修改调用方数组，事件快照与内部状态互相隔离', async () => {
    const keys = ['1']
    const w = make({ rowSelection: true, selectedRowKeys: keys })
    await rows(w)[1].get('input').setValue(true)
    expect(keys).toEqual(['1'])
    const first = w.emitted('selection-change')![0][0] as string[]
    await rows(w)[2].get('input').setValue(true)
    expect(first).toEqual(['1', '2'])
    first.push('23')
    await w.vm.$nextTick()
    expect((rows(w)[22].get('input').element as HTMLInputElement).checked).toBe(false)
  })

  it('全选/半选取当前页键交集，不按长度判断', () => {
    const w = make({ rowSelection: true, selectedRowKeys: ['outside', '1'], dataSource: data.slice(0, 2) })
    const input = w.get('thead input').element as HTMLInputElement
    expect(input.checked).toBe(false)
    expect(input.indeterminate).toBe(true)
  })

  it('未传 pagination 保持全部数据，且不渲染分页器', () => {
    const w = make()
    expect(rows(w)).toHaveLength(23)
    expect(w.findComponent(GPagination).exists()).toBe(false)
  })
})
