// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'

import GColumn from '@/components/ui/display/GColumn.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const rows = [
  { id: 1, a: 'A1', b: 'B1', c: 'C1', d: 'D1' },
  { id: 2, a: 'A2', b: 'B2', c: 'C2', d: 'D2' },
  { id: 3, a: 'A3', b: 'B3', c: 'C3', d: 'D3' },
  { id: 4, a: 'A4', b: 'B4', c: 'C4', d: 'D4' }
]

function makeColumns(extra: any[] = [], opts: { sortableA?: boolean } = {}) {
  return () => [
    ...extra,
    h(GColumn, { field: 'a', header: 'A', sortable: opts.sortableA }),
    h(GColumn, { field: 'b', header: 'B' }),
    h(GColumn, { field: 'c', header: 'C' }),
    h(GColumn, { field: 'd', header: 'D' })
  ]
}

function mountTable(props: Record<string, unknown> = {}, columns?: () => any[]) {
  return mount(GDataTable, {
    props: { value: rows, dataKey: 'id', ...props },
    slots: { default: columns ?? makeColumns() },
    global: { plugins: [i18n] }
  })
}

function mockRect(el: Element, left: number, width: number, top = 0, height = 40) {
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

afterEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
  vi.restoreAllMocks()
})

describe('GDataTable 行拖拽手柄图标', () => {
  it('默认图标为三横线 Bars，rowReorderIcon 与 #rowreordericon 插槽可定制，手柄 cursor 为 move', async () => {
    const handleColumns = () => [
      h(GColumn, { rowReorder: true, reorderableColumn: false }),
      h(GColumn, { field: 'a', header: 'A' })
    ]
    const byDefault = mountTable({}, handleColumns)
    const defaultHandle = byDefault.find('.g-datatable__reorder-handle')
    expect(defaultHandle.exists()).toBe(true)
    expect(defaultHandle.find('svg path').attributes('d')).toBe('M5 7h14M5 12h14M5 17h14')
    expect(defaultHandle.find('i').exists()).toBe(false)
    const css = readFileSync(resolve(process.cwd(), 'src/components/ui/display/GDataTable.styles.css'), 'utf8')
    expect(css).toMatch(/\.g-datatable__reorder-handle\)\s*\{[^}]*cursor:\s*var\(--g-datatable-drag-cursor/)

    const byClass = mountTable({}, () => [
      h(GColumn, { rowReorder: true, reorderableColumn: false, rowReorderIcon: 'fas fa-bars' }),
      h(GColumn, { field: 'a', header: 'A' })
    ])
    const classHandle = byClass.find('.g-datatable__reorder-handle')
    expect(classHandle.find('i').classes()).toContain('fas')
    expect(classHandle.find('svg').exists()).toBe(false)

    const bySlot = mountTable({}, () => [
      h(
        GColumn,
        { rowReorder: true, reorderableColumn: false },
        { rowreordericon: () => h('span', { class: 'custom-drag-icon' }, '≡') }
      ),
      h(GColumn, { field: 'a', header: 'A' })
    ])
    const slotHandle = bySlot.find('.g-datatable__reorder-handle')
    expect(slotHandle.find('.custom-drag-icon').exists()).toBe(true)
    expect(slotHandle.find('svg').exists()).toBe(false)
  })
})

describe('GDataTable 行拖拽模式（手柄 vs 选中整行，互斥）', () => {
  it('手柄模式：选中整行也不触发整行拖拽；初始同时配置时手柄优先并 warning 忽略 rowReorderSelection', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mountTable(
      { selectionMode: 'multiple', selection: [rows[1]], rowReorderSelection: true },
      () => [
        h(GColumn, { rowReorder: true, reorderableColumn: false }),
        h(GColumn, { field: 'a', header: 'A' }),
        h(GColumn, { field: 'b', header: 'B' })
      ]
    )
    await nextTick()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('rowReorderSelection 已被忽略'))
    const handle = wrapper.find('.g-datatable__reorder-handle')
    expect(handle.exists()).toBe(true)
    const trs = wrapper.findAll('tbody tr')
    expect(trs[1].classes()).toContain('g-datatable__row--selected')
    expect(trs[1].attributes('draggable')).toBeUndefined()
    // 手柄起拖仍走旧语义（目标行 dataIndex）
    await handle.trigger('dragstart')
    await trs[2].trigger('dragover')
    await trs[2].trigger('drop')
    const event = wrapper.emitted('row-reorder')?.[0]?.[0] as any
    expect(event).toMatchObject({ dragIndex: 0, dropIndex: 2 })
    expect(event.mode).toBeUndefined()
  })

  it('动态开启 rowReorderSelection：已锁定手柄模式后新配置被忽略', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mountTable(
      { selectionMode: 'multiple', selection: [rows[1]] },
      () => [
        h(GColumn, { rowReorder: true, reorderableColumn: false }),
        h(GColumn, { field: 'a', header: 'A' }),
        h(GColumn, { field: 'b', header: 'B' })
      ]
    )
    await nextTick()
    await wrapper.setProps({ rowReorderSelection: true })
    await nextTick()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('rowReorderSelection 已被忽略'))
    const trs = wrapper.findAll('tbody tr')
    expect(trs[1].attributes('draggable')).toBeUndefined()
    expect(wrapper.find('.g-datatable__reorder-handle').classes()).toContain('g-datatable__reorder-handle')
  })

  it('selection 模式：选中行可拖，整块插入 before/after 并带 rowIndexes/insertIndex；无变化不发事件', async () => {
    const wrapper = mountTable({
      selectionMode: 'multiple',
      selection: [rows[1], rows[3]],
      rowReorderSelection: true
    })
    await nextTick()
    const trs = wrapper.findAll('tbody tr')
    expect(trs[0].attributes('draggable')).toBeUndefined()
    expect(trs[1].attributes('draggable')).toBe('true')
    expect(trs[1].classes()).toContain('g-datatable__row--reorderable')
    expect(trs[3].attributes('draggable')).toBe('true')

    // 拖起第 2 行（index 1），拖到第 3 行（index 2）下半区 → 整块 [1,3] 插到 index 2 之后
    await trs[1].find('td').trigger('dragstart')
    mockRect(trs[2].element, 0, 400, 100, 40)
    await trs[2].trigger('dragover', { clientY: 135 })
    const indicator = wrapper.find('.g-datatable__row-reorder-indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.attributes('style')).toContain('top: 140px')
    expect(indicator.findAll('svg')).toHaveLength(2)
    await trs[2].trigger('drop', { clientY: 135 })
    const event = wrapper.emitted('row-reorder')?.[0]?.[0] as any
    expect(event).toMatchObject({
      dragIndex: 1,
      dropIndex: 2,
      mode: 'selection',
      rowIndexes: [1, 3],
      insertIndex: 2
    })
    expect(wrapper.find('.g-datatable__row-reorder-indicator').exists()).toBe(false)

    // 相邻原地投放（选中单行 1 拖到行 0 之后）→ 无变化不发事件
    const one = mountTable({ selectionMode: 'multiple', selection: [rows[1]], rowReorderSelection: true })
    await nextTick()
    const oneRows = one.findAll('tbody tr')
    await oneRows[1].find('td').trigger('dragstart')
    mockRect(oneRows[0].element, 0, 400, 0, 40)
    await oneRows[0].trigger('dragover', { clientY: 30 })
    expect(one.find('.g-datatable__row-reorder-indicator').exists()).toBe(true)
    await oneRows[0].trigger('drop', { clientY: 30 })
    expect(one.emitted('row-reorder')).toBeUndefined()
    expect(one.find('.g-datatable__row-reorder-indicator').exists()).toBe(false)

    // 拖到选中块内 → 不显示指示器、不发事件
    await trs[1].find('td').trigger('dragstart')
    await trs[3].trigger('dragover', { clientY: 300 })
    expect(wrapper.find('.g-datatable__row-reorder-indicator').exists()).toBe(false)
    await trs[3].trigger('drop', { clientY: 300 })
    expect(wrapper.emitted('row-reorder')).toHaveLength(1)
  })

  it('selection 模式：交互控件起拖不触发；行内按钮仍可正常交互', async () => {
    const wrapper = mountTable(
      { selectionMode: 'multiple', selection: [rows[0]], rowReorderSelection: true },
      () => [
        h(GColumn, { field: 'a', header: 'A' }, { body: ({ data }: any) => h('button', { class: 'row-btn' }, data.a) }),
        h(GColumn, { field: 'b', header: 'B' })
      ]
    )
    await nextTick()
    const tr = wrapper.findAll('tbody tr')[0]
    const btn = tr.find('.row-btn')
    const evt = new Event('dragstart', { bubbles: true, cancelable: true })
    btn.element.dispatchEvent(evt)
    await nextTick()
    expect(evt.defaultPrevented).toBe(true)
    mockRect(tr.element, 0, 400, 0, 40)
    // 未进入块拖拽状态：dragover 其他行不出现指示器
    const tr2 = wrapper.findAll('tbody tr')[1]
    mockRect(tr2.element, 0, 400, 40, 40)
    await tr2.trigger('dragover', { clientY: 70 })
    expect(wrapper.find('.g-datatable__row-reorder-indicator').exists()).toBe(false)
  })
})

describe('GDataTable 整列选中与右键选择', () => {
  it('未配置排序的列：左键点列头选整列并高亮，点另一列替换，点表体清除', async () => {
    const wrapper = mountTable({ columnSelectable: true })
    const headers = () => wrapper.findAll('.g-datatable__header-cell')
    const firstRowCells = () => wrapper.findAll('tbody tr')[0].findAll('td')

    await headers()[0].trigger('click')
    expect(wrapper.emitted('column-selection-change')?.[0]).toEqual([['a']])
    expect(wrapper.emitted('update:columnSelection')?.[0]).toEqual([['a']])
    expect(headers()[0].classes()).toContain('g-datatable__header-cell--column-selected')
    expect(firstRowCells()[0].classes()).toContain('g-datatable__cell--column-selected')
    expect(firstRowCells()[1].classes()).not.toContain('g-datatable__cell--column-selected')

    await headers()[2].trigger('click')
    expect(wrapper.emitted('column-selection-change')?.[1]).toEqual([['c']])
    expect(headers()[0].classes()).not.toContain('g-datatable__header-cell--column-selected')
    expect(headers()[2].classes()).toContain('g-datatable__header-cell--column-selected')
    expect(firstRowCells()[2].classes()).toContain('g-datatable__cell--column-selected')

    await firstRowCells()[1].trigger('click')
    expect(wrapper.emitted('column-selection-change')?.[2]).toEqual([[]])
    expect(headers()[2].classes()).not.toContain('g-datatable__header-cell--column-selected')
  })

  it('配置排序的列：左键点列头仍为排序不选列；右键直接选中（Ctrl/Meta 多选切换）与右键事件', async () => {
    const wrapper = mountTable(
      { columnSelectable: true, columnSelectOnContextMenu: true },
      makeColumns([], { sortableA: true })
    )
    const headers = () => wrapper.findAll('.g-datatable__header-cell')
    await headers()[0].trigger('click')
    expect(wrapper.emitted('sort')).toBeTruthy()
    expect(wrapper.emitted('column-selection-change')).toBeUndefined()
    expect(headers()[0].classes()).not.toContain('g-datatable__header-cell--column-selected')

    // 右键直接选中（表头）
    await headers()[0].trigger('contextmenu')
    const ctxEvent = wrapper.emitted('column-contextmenu')?.[0]?.[0] as any
    expect(ctxEvent.columnKey).toBe('a')
    expect(ctxEvent.column.field).toBe('a')
    expect(wrapper.emitted('column-selection-change')?.[0]).toEqual([['a']])
    expect(headers()[0].classes()).toContain('g-datatable__header-cell--column-selected')

    // Ctrl+右键加选/取消多列（表体单元格）
    const cells = wrapper.findAll('tbody tr')[0].findAll('td')
    await cells[1].trigger('contextmenu', { ctrlKey: true })
    expect(wrapper.emitted('column-selection-change')?.[1]).toEqual([['a', 'b']])
    expect(cells[1].classes()).toContain('g-datatable__cell--column-selected')
    await cells[1].trigger('contextmenu', { ctrlKey: true })
    expect(wrapper.emitted('column-selection-change')?.[2]).toEqual([['a']])
    expect(cells[1].classes()).not.toContain('g-datatable__cell--column-selected')
  })

  it('右键菜单模式：派发 column-contextmenu 不改选中；受控 columnSelection 与 expose 方法可用', async () => {
    const wrapper = mountTable({ columnSelectable: true })
    await wrapper.findAll('.g-datatable__header-cell')[1].trigger('contextmenu')
    expect(wrapper.emitted('column-contextmenu')?.[0]?.[0]).toMatchObject({ columnKey: 'b' })
    expect(wrapper.emitted('column-selection-change')).toBeUndefined()

    const vm = wrapper.vm as any
    vm.selectColumn('a')
    vm.selectColumn('c', { additive: true })
    await nextTick()
    expect(wrapper.emitted('column-selection-change')).toEqual([[['a']], [['a', 'c']]])
    expect(wrapper.findAll('.g-datatable__header-cell')[2].classes()).toContain('g-datatable__header-cell--column-selected')
    vm.clearColumnSelection()
    await nextTick()
    expect(wrapper.emitted('column-selection-change')?.[2]).toEqual([[]])
    expect(wrapper.findAll('.g-datatable__header-cell')[2].classes()).not.toContain('g-datatable__header-cell--column-selected')
  })

  it('columnSelectable 关闭时不选列、不派发 column-contextmenu', async () => {
    const wrapper = mountTable()
    await wrapper.findAll('.g-datatable__header-cell')[0].trigger('click')
    await wrapper.findAll('.g-datatable__header-cell')[0].trigger('contextmenu')
    expect(wrapper.emitted('column-selection-change')).toBeUndefined()
    expect(wrapper.emitted('column-contextmenu')).toBeUndefined()
  })
})

describe('GDataTable 选中整列块拖拽换序', () => {
  function mountWithSelection() {
    const wrapper = mountTable({ columnSelectable: true, reorderableColumns: true })
    const vm = wrapper.vm as any
    vm.selectColumn('a')
    vm.selectColumn('c', { additive: true })
    return wrapper
  }

  it('在选中列任意单元格起拖：整块移动列，复用表头指示箭头并派发扩展 column-reorder', async () => {
    const wrapper = mountWithSelection()
    await nextTick()
    expect(wrapper.findAll('.g-datatable__header-cell').map(th => th.text())).toEqual(['A', 'B', 'C', 'D'])
    const cells = wrapper.findAll('tbody tr')[0].findAll('td')
    await cells[0].trigger('dragstart')
    mockRect(cells[3].element, 300, 100)
    await cells[3].trigger('dragover', { clientX: 380 })
    const thD = wrapper.findAll('.g-datatable__header-cell')[3]
    const indicator = thD.find('.g-datatable__reorder-indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.classes()).toContain('g-datatable__reorder-indicator--after')
    await cells[3].trigger('drop', { clientX: 380 })
    const headers = wrapper.findAll('.g-datatable__header-cell')
    expect(headers.map(th => th.text())).toEqual(['B', 'D', 'A', 'C'])
    const event = wrapper.emitted('column-reorder')?.[0]?.[0] as any
    expect(event).toMatchObject({
      dragIndex: 0,
      dropIndex: 2,
      mode: 'selection',
      columnIndexes: [0, 2],
      insertIndex: 2
    })
    expect(event.column.field).toBe('a')
    // 选中态跟随列 key：A、C 移动到末尾仍高亮
    expect(headers[2].classes()).toContain('g-datatable__header-cell--column-selected')
    expect(headers[3].classes()).toContain('g-datatable__header-cell--column-selected')
    expect(headers[0].classes()).not.toContain('g-datatable__header-cell--column-selected')
    expect(wrapper.find('.g-datatable__reorder-indicator').exists()).toBe(false)
  })

  it('选中列块原地/目标在块内不换序不发事件；非选中列单元格起拖不启动', async () => {
    const wrapper = mountWithSelection()
    await nextTick()
    const cells = wrapper.findAll('tbody tr')[0].findAll('td')
    // 目标在选中块内
    await cells[0].trigger('dragstart')
    await cells[2].trigger('dragover', { clientX: 240 })
    expect(wrapper.find('.g-datatable__reorder-indicator').exists()).toBe(false)
    await cells[2].trigger('drop', { clientX: 240 })
    expect(wrapper.emitted('column-reorder')).toBeUndefined()

    // 相邻同槽无变化：选中连续块 A/B 拖到 C 之前（原位置）→ 不显示异常、不发事件
    const contiguous = mountTable({ columnSelectable: true, reorderableColumns: true })
    const cvm = contiguous.vm as any
    cvm.selectColumn('a')
    cvm.selectColumn('b', { additive: true })
    await nextTick()
    const ccells = contiguous.findAll('tbody tr')[0].findAll('td')
    await ccells[0].trigger('dragstart')
    mockRect(ccells[2].element, 200, 100)
    await ccells[2].trigger('dragover', { clientX: 210 })
    expect(contiguous.find('.g-datatable__reorder-indicator').exists()).toBe(true)
    await ccells[2].trigger('drop', { clientX: 210 })
    expect(contiguous.emitted('column-reorder')).toBeUndefined()
    expect(contiguous.findAll('.g-datatable__header-cell').map(th => th.text())).toEqual(['A', 'B', 'C', 'D'])

    // 非选中列单元格（B）起拖：不启动列块拖拽
    const bCell = cells[1]
    const evt = new Event('dragstart', { bubbles: true, cancelable: true })
    bCell.element.dispatchEvent(evt)
    expect(evt.defaultPrevented).toBe(true)
    await cells[3].trigger('dragover', { clientX: 390 })
    expect(wrapper.find('.g-datatable__reorder-indicator').exists()).toBe(false)
  })

  it('同时选中整行与整列时拖拽起于选中列单元格：列块拖拽优先', async () => {
    const wrapper = mountTable({
      columnSelectable: true,
      reorderableColumns: true,
      selectionMode: 'multiple',
      selection: [rows[0]],
      rowReorderSelection: true
    })
    const vm = wrapper.vm as any
    vm.selectColumn('a')
    await nextTick()
    const tr = wrapper.findAll('tbody tr')[0]
    const cells = tr.findAll('td')
    await cells[0].trigger('dragstart')
    mockRect(cells[2].element, 200, 100)
    await cells[2].trigger('dragover', { clientX: 280 })
    expect(wrapper.find('.g-datatable__reorder-indicator').exists()).toBe(true)
    await cells[2].trigger('drop', { clientX: 280 })
    const colEvent = wrapper.emitted('column-reorder')?.[0]?.[0] as any
    expect(colEvent.mode).toBe('selection')
    expect(wrapper.emitted('row-reorder')).toBeUndefined()
    expect(wrapper.findAll('.g-datatable__header-cell').map(th => th.text())).toEqual(['B', 'C', 'A', 'D'])
  })
})

describe('GDataTable 拖拽光标配置 dragCursor', () => {
  it('默认 move，可配 grab/grabbing 枚举与任意合法 CSS cursor 字符串；空值回退 move', async () => {
    const wrapper = mountTable({ reorderableColumns: true })
    const root = wrapper.element as HTMLElement
    expect(root.style.getPropertyValue('--g-datatable-drag-cursor')).toBe('move')
    await wrapper.setProps({ dragCursor: 'grab' })
    expect(root.style.getPropertyValue('--g-datatable-drag-cursor')).toBe('grab')
    await wrapper.setProps({ dragCursor: 'grabbing' })
    expect(root.style.getPropertyValue('--g-datatable-drag-cursor')).toBe('grabbing')
    await wrapper.setProps({ dragCursor: 'url(/custom.cur) 4 4, pointer' })
    expect(root.style.getPropertyValue('--g-datatable-drag-cursor')).toBe('url(/custom.cur) 4 4, pointer')
    await wrapper.setProps({ dragCursor: '' })
    expect(root.style.getPropertyValue('--g-datatable-drag-cursor')).toBe('move')
    const css = readFileSync(resolve(process.cwd(), 'src/components/ui/display/GDataTable.styles.css'), 'utf8')
    expect(css.match(/var\(--g-datatable-drag-cursor/g)?.length ?? 0).toBeGreaterThanOrEqual(4)
  })
})

describe('GColumn registry 整块重排', () => {
  it('registry.reorderMany 保持块内顺序并插到目标之前/之后', async () => {
    const { createColumnRegistry, visibleColumns } = await import('@/components/ui/display/columnRegistry')
    const registry = createColumnRegistry()
    const props = (field: string) => ({ field } as any)
    const a = registry.registerColumn(props('a'), {})
    const b = registry.registerColumn(props('b'), {})
    const c = registry.registerColumn(props('c'), {})
    const d = registry.registerColumn(props('d'), {})
    registry.reorderMany([a.uid, c.uid], d.uid, 'after')
    expect(visibleColumns(registry.instances.value).map(col => col.props.field)).toEqual(['b', 'd', 'a', 'c'])
    registry.reorderMany([a.uid, c.uid], b.uid, 'before')
    expect(visibleColumns(registry.instances.value).map(col => col.props.field)).toEqual(['a', 'c', 'b', 'd'])
    // 目标在块内：忽略
    registry.reorderMany([a.uid, c.uid], a.uid, 'after')
    expect(visibleColumns(registry.instances.value).map(col => col.props.field)).toEqual(['a', 'c', 'b', 'd'])
    void b
  })
})
