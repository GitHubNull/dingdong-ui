// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { h, defineComponent, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import GTable from '@/components/ui/display/GTable.vue'
import GPagination from '@/components/ui/navigation/GPagination.vue'
import { useDensity } from '@/composables/useDensity'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})
const columns = [{ key: 'name', title: 'Name', sortable: true, width: '120px' }]
const make = (props: Record<string, unknown> = {}, slots = {}) => mount(GTable, {
  props: { columns, dataSource: [{ id: 'a', name: 'Alpha' }, { id: 'b', name: 'Beta' }], ...props },
  slots, global: { plugins: [i18n] }
})
beforeEach(() => { vi.spyOn(console, 'log').mockImplementation(() => {}) })
afterEach(() => { vi.restoreAllMocks() })

function mockRect(el: Element, left: number, width: number, top = 0, height = 36) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    top,
    left,
    bottom: top + height,
    right: left + width,
    width,
    height,
    x: left,
    y: top,
    toJSON: () => ({})
  } as DOMRect)
}

describe('GTable remaining public API', () => {
  it('行颜色保留内置映射/自定义背景，渲染及右键不打印调用方记录', async () => {
    const w = make({ dataSource: [{ id: 'x', color: '#ff4444' }, { id: 'y', color: '#123456' }] })
    expect(w.findAll('tbody tr')[0].classes()).toContain('bg-red-50')
    expect((w.findAll('tbody tr')[1].element as HTMLElement).style.borderLeft).toContain('#123456')
    await w.get('tbody tr').trigger('contextmenu')
    expect(console.log).not.toHaveBeenCalled()
  })

  it('striped/sticky/showBorder 对应真实渲染开关，旧 size 保留', async () => {
    const w = make({ striped: true, sticky: true, showBorder: false, size: 'small', bordered: false })
    expect(w.findAll('tbody tr')[1].classes()).toContain('g-table__row--striped')
    expect(w.get('thead').classes()).toContain('g-table__head--sticky')
    expect(w.classes()).toContain('g-table-wrapper--borderless')
    expect(w.get('table').classes()).toContain('g-table--small')
    expect(w.get('table').classes()).not.toContain('border')
    await w.setProps({ striped: false, sticky: false, showBorder: true })
    expect(w.findAll('tbody tr')[1].classes()).not.toContain('g-table__row--striped')
    expect(w.get('thead').classes()).not.toContain('g-table__head--sticky')
    expect(w.classes()).not.toContain('g-table-wrapper--borderless')
  })

  it('column formatter 用于回退文本，slot 仍接收原始value，alignment使用静态类', async () => {
    const col = { key: 'shown', dataIndex: 'name', title: 'Name', align: 'right', formatter: (v: string) => `(${v})` }
    const w = make({ columns: [col] })
    expect(w.get('tbody td').text()).toBe('(Alpha)')
    expect(w.get('tbody td').classes()).toContain('text-right')
    expect(w.get('thead th').classes()).toContain('text-right')
    const s = make({ columns: [col] }, { 'cell-shown': ({ value }: any) => value })
    expect(s.get('tbody td').text()).toBe('Alpha')
  })

  it('精确列宽保留单位和0；多个 fixed 列使用各自累计偏移，受外部宽度动态驱动', async () => {
    const w = make({ columns: [
      { key: 'a', title: 'A', width: '20%', fixed: 'left' },
      { key: 'b', title: 'B', width: '80px', fixed: 'left' },
      { key: 'c', title: 'C', width: '4rem', fixed: 'right' }
    ] })
    const headers = w.findAll('th')
    expect((headers[0].element as HTMLElement).style.width).toBe('20%')
    expect((headers[0].element as HTMLElement).style.left).toBe('0px')
    expect((headers[1].element as HTMLElement).style.left).toBe('calc(20%)')
    expect((headers[2].element as HTMLElement).style.right).toBe('0px')
    expect(w.get('tbody td').classes()).toContain('g-table__cell--fixed')
    await w.setProps({ columnWidths: { a: 0 } })
    expect((w.get('th').element as HTMLElement).style.width).toBe('0px')
    await w.setProps({ columnWidths: undefined })
    expect((w.get('th').element as HTMLElement).style.width).toBe('20%')
  })

  it('resizeHandleIcon 实际呈现而非空prop', () => {
    const w = make({ showResizeHandle: true, resizeHandleIcon: 'fas fa-arrows-alt-h' })
    expect(w.get('.g-table__resize-handle').find('svg').exists()).toBe(true)
  })

  it('列宽拖拽隔离实例，卸载清理文档监听和恢复原body样式', async () => {
    const onResize = vi.fn()
    const a = make({ showResizeHandle: true })
    const b = make({ showResizeHandle: true, onColumnResize: onResize })
    document.body.append(a.element, b.element)
    const originalCursor = document.body.style.cursor
    const originalSelect = document.body.style.userSelect
    document.body.style.cursor = 'crosshair'
    document.body.style.userSelect = 'text'
    try {
      await b.get('.g-table__resize-handle').trigger('mousedown', { clientX: 0 })
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 30 }))
      await b.vm.$nextTick()
      expect((a.get('th').element as HTMLElement).style.width).toBe('120px')
      expect((b.get('th').element as HTMLElement).style.width).toBe('150px')
      expect(onResize.mock.calls).toEqual([['name', 150]])
      b.unmount()
      expect(document.body.style.cursor).toBe('crosshair')
      expect(document.body.style.userSelect).toBe('text')
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 50 }))
      expect(onResize.mock.calls).toHaveLength(1)
    } finally {
      a.unmount(); b.unmount()
      document.body.style.cursor = originalCursor
      document.body.style.userSelect = originalSelect
    }
  })

  it('title/actions/footer/empty slots，showHeader控制标题区域，maxHeight/fillHeight/layout及attrs透传', async () => {
    const w = make({ title: 'Title', maxHeight: '210px', tableLayout: 'fixed', class: 'consumer', style: 'height: 300px' },
      { actions: () => 'Action', footer: () => 'Footer' })
    expect(w.get('.g-table__title').text()).toBe('Title')
    expect(w.get('.g-table__actions').text()).toBe('Action')
    expect(w.get('.g-table__info').text()).toBe('Footer')
    expect(w.classes()).toContain('consumer')
    expect((w.element as HTMLElement).style.height).toBe('300px')
    expect((w.get('.g-table__container').element as HTMLElement).style.maxHeight).toBe('210px')
    expect((w.get('table').element as HTMLElement).style.tableLayout).toBe('fixed')
    await w.setProps({ showHeader: false, fillHeight: true, dataSource: [], emptyText: 'Nothing', emptyHint: 'Try again' })
    expect(w.find('.g-table__header').exists()).toBe(false)
    expect(w.get('.g-table__empty').text()).toBe('NothingTry again')
    expect((w.get('.g-table__container').element as HTMLElement).style.maxHeight).toBe('none')
    const empty = make({ dataSource: [] }, { empty: () => 'Custom empty', title: () => 'Custom title' })
    expect(empty.get('.g-table__empty').text()).toBe('Custom empty')
    expect(empty.get('.g-table__title').text()).toBe('Custom title')
  })

  it('排序三态/非排序列、双击交互控件保护、拖列只通知且事件顺序数组独立', async () => {
    const w = make({ rowSelection: true, columnDraggable: true, columns: [...columns, { key: 'id', title: 'ID' }] })
    const headers = w.findAll('th[data-column]')
    await headers[1].trigger('click')
    expect(w.emitted('sort-change')).toBeUndefined()
    for (let i = 0; i < 3; i++) await headers[0].trigger('click')
    expect(w.emitted('sort-change')).toEqual([['name', 'asc'], ['name', 'desc'], ['', null]])
    await w.get('tbody input').trigger('dblclick')
    expect(w.emitted('row-dblclick')).toBeUndefined()
    await headers[0].trigger('dragstart')
    mockRect(headers[1].element, 100, 100)
    await headers[1].trigger('dragover', { clientX: 180 })
    const indicator = headers[1].find('.g-table__reorder-indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.classes()).toContain('g-table__reorder-indicator--after')
    expect(indicator.findAll('svg')).toHaveLength(2)
    await headers[1].trigger('drop')
    expect(w.emitted('column-reorder')).toEqual([[['id', 'name']]])
    expect(w.findAll('th[data-column]').map(x => x.attributes('data-column'))).toEqual(['name', 'id'])
    expect(headers[1].find('.g-table__reorder-indicator').exists()).toBe(false)
  })

  it('dragCursor 默认 move，可配 grab 或任意合法 cursor 字符串，空值回退 move', async () => {
    const w = make({ columnDraggable: true })
    const root = w.element as HTMLElement
    expect(root.style.getPropertyValue('--g-table-drag-cursor')).toBe('move')
    await w.setProps({ dragCursor: 'grab' })
    expect(root.style.getPropertyValue('--g-table-drag-cursor')).toBe('grab')
    await w.setProps({ dragCursor: 'pointer' })
    expect(root.style.getPropertyValue('--g-table-drag-cursor')).toBe('pointer')
    await w.setProps({ dragCursor: '' })
    expect(root.style.getPropertyValue('--g-table-drag-cursor')).toBe('move')
  })

  it('列拖拽：悬停四向光标、左半区插到目标之前、相邻原地不通知、手柄起拖被忽略', async () => {
    const w = make({
      columnDraggable: true,
      showResizeHandle: true,
      columns: [
        { key: 'a', title: 'A' },
        { key: 'b', title: 'B' },
        { key: 'c', title: 'C' }
      ]
    })
    const headers = w.findAll('th[data-column]')
    expect(headers[0].attributes('draggable')).toBe('true')
    const css = readFileSync(resolve(process.cwd(), 'src/components/ui/display/GTable.styles.css'), 'utf8')
    expect(css).toMatch(/\.g-table__cell--header\[draggable="true"\]\s*\{[^}]*cursor:\s*var\(--g-table-drag-cursor/)

    // 从列宽手柄起拖不启动列拖
    await headers[0].find('.g-table__resize-handle').trigger('dragstart')
    mockRect(headers[1].element, 100, 100)
    await headers[1].trigger('dragover', { clientX: 180 })
    expect(headers[1].find('.g-table__reorder-indicator').exists()).toBe(false)

    // 左半区：A 插到 C 之前
    await headers[0].trigger('dragstart')
    mockRect(headers[2].element, 200, 100)
    await headers[2].trigger('dragover', { clientX: 210 })
    expect(headers[2].find('.g-table__reorder-indicator').classes()).toContain('g-table__reorder-indicator--before')
    await headers[2].trigger('drop')
    expect(w.emitted('column-reorder')).toEqual([[['b', 'a', 'c']]])

    // 相邻左半区原地投放：不换序也不通知
    await headers[0].trigger('dragstart')
    mockRect(headers[1].element, 100, 100)
    await headers[1].trigger('dragover', { clientX: 110 })
    expect(headers[1].find('.g-table__reorder-indicator').exists()).toBe(true)
    await headers[1].trigger('drop')
    expect(w.emitted('column-reorder')).toHaveLength(1)
    expect(headers[1].find('.g-table__reorder-indicator').exists()).toBe(false)
  })
})

describe('GTable density', () => {
  it.each([['tight', 4, 2], ['compact', 8, 4], ['normal', 16, 12], ['relaxed', 24, 16], ['loose', 32, 24]])(
    '%s 为实际容器prop，单元格和header/footer消费空间token，不改变size字号', (density, px, py) => {
      const w = make({ density, size: 'large', pagination: true, title: 'Density' })
      expect(w.props('density' as never)).toBe(density)
      const style = (w.element as HTMLElement).style
      expect(style.getPropertyValue('--g-table-density-px')).toBe(`${px}px`)
      expect(style.getPropertyValue('--g-table-density-py')).toBe(`${py}px`)
      expect(w.get('table').classes()).toContain('g-table--large')
      const css = readFileSync(resolve(process.cwd(), 'src/components/ui/display/GTable.styles.css'), 'utf8')
      expect(css).toMatch(/padding[^;]*var\(--g-table-density-py[^;]*var\(--g-table-density-px/)
      expect(css).toMatch(/\.g-table__header[\s\S]*--g-table-density/)
      expect(css).toMatch(/\.g-table__footer[\s\S]*--g-table-density/)
      expect(css).not.toMatch(/font-size[^;]*density/)
    }
  )

  it('继承原始七档并向分页器透传，显式覆盖/移除响应式，未设置恢复旧外观变量', async () => {
    const level = ref<string | undefined>('xs')
    const own = ref<string | undefined>()
    const Host = defineComponent({ setup() {
      useDensity(() => level.value, 'control', 'host')
      return () => h(GTable, { columns, dataSource: [], pagination: true, density: own.value as any })
    } })
    const w = mount(Host, { global: { plugins: [i18n] } })
    const table = w.getComponent(GTable)
    const pager = w.getComponent(GPagination)
    expect((table.element as HTMLElement).style.getPropertyValue('--g-table-density-px')).toBe('8px')
    expect((pager.element as HTMLElement).style.getPropertyValue('--g-pagination-density-px')).toBe('6px')
    own.value = 'loose'; await w.vm.$nextTick()
    expect((pager.element as HTMLElement).style.getPropertyValue('--g-pagination-density-px')).toBe('24px')
    own.value = undefined; level.value = undefined; await w.vm.$nextTick()
    expect((table.element as HTMLElement).style.getPropertyValue('--g-table-density-px')).toBe('initial')
  })
})
