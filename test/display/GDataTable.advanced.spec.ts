// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import GColumn from '@/components/ui/display/GColumn.vue'
import GDataTable from '@/components/ui/display/GDataTable.vue'
import { i18n } from '@/i18n'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const products = [
  { id: 1, name: 'Bamboo', price: 65 },
  { id: 2, name: 'Watch', price: 12 },
  { id: 3, name: 'Shirt', price: 30 },
  { id: 4, name: 'Pants', price: 44 }
]

function mountTable(props: Record<string, unknown> = {}, columns?: () => any[]) {
  return mount(GDataTable, {
    props: { value: products, dataKey: 'id', ...props },
    slots: {
      default: columns ?? (() => [
        h(GColumn, { field: 'name', header: 'Name', sortable: true }),
        h(GColumn, { field: 'price', header: 'Price' })
      ])
    },
    global: { plugins: [i18n] }
  })
}

afterEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
  vi.restoreAllMocks()
})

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

describe('GDataTable 列宽与重排', () => {
  it('resizableColumns（expand 模式）：拖拽手柄调整列宽并发 column-resize-end', async () => {
    const wrapper = mountTable({ resizableColumns: true, columnResizeMode: 'expand' })
    expect(wrapper.find('.g-datatable__table').classes()).toContain('g-datatable__table--resizable')
    const handles = wrapper.findAll('.g-datatable__resize-handle')
    expect(handles).toHaveLength(2)

    await handles[0].trigger('mousedown', { clientX: 100 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 150 }))
    await nextTick()
    const firstTh = wrapper.findAll('.g-datatable__header-cell')[0]
    expect(firstTh.attributes('style')).toContain('width: 50px')
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 150 }))
    await nextTick()
    const event = wrapper.emitted('column-resize-end')?.[0]?.[0] as any
    expect(event.delta).toBe(50)
    expect(event.column.field).toBe('name')
  })

  it('reorderableColumns：可拖表头四向光标类、右半区投放插到目标之后并发 column-reorder', async () => {
    const wrapper = mountTable({ reorderableColumns: true })
    const headers = wrapper.findAll('.g-datatable__header-cell')
    expect(headers[0].attributes('draggable')).toBe('true')
    expect(headers[0].classes()).toContain('g-datatable__header-cell--reorderable')
    const css = readFileSync(resolve(process.cwd(), 'src/components/ui/display/GDataTable.styles.css'), 'utf8')
    expect(css).toMatch(/\.g-datatable__header-cell--reorderable\)\s*\{[^}]*cursor:\s*var\(--g-datatable-drag-cursor/)
    expect(wrapper.element.style.getPropertyValue('--g-datatable-drag-cursor')).toBe('move')
    await headers[0].trigger('dragstart')
    mockRect(headers[1].element, 100, 100)
    await headers[1].trigger('dragover', { clientX: 180 })
    const indicator = headers[1].find('.g-datatable__reorder-indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.classes()).toContain('g-datatable__reorder-indicator--after')
    expect(indicator.findAll('svg')).toHaveLength(2)
    await headers[1].trigger('drop')
    expect(headers[1].find('.g-datatable__reorder-indicator').exists()).toBe(false)
    const order = wrapper.findAll('.g-datatable__header-cell').map(th => th.text())
    expect(order[0]).toContain('Price')
    expect(order[1]).toContain('Name')
    const event = wrapper.emitted('column-reorder')?.[0]?.[0] as any
    expect(event.dragIndex).toBe(0)
    expect(event.dropIndex).toBe(1)
    // 表体列顺序同步
    const firstRowCells = wrapper.findAll('.g-datatable__row')[0].findAll('.g-datatable__cell')
    expect(firstRowCells[0].text()).toBe('65')
  })

  it('reorderableColumns：左半区投放插到目标之前，dropIndex 为新位置', async () => {
    const wrapper = mountTable({ reorderableColumns: true }, () => [
      h(GColumn, { field: 'name', header: 'Name' }),
      h(GColumn, { field: 'price', header: 'Price' }),
      h(GColumn, { field: 'stock', header: 'Stock' })
    ])
    const headers = wrapper.findAll('.g-datatable__header-cell')
    await headers[0].trigger('dragstart')
    mockRect(headers[2].element, 200, 100)
    await headers[2].trigger('dragover', { clientX: 210 })
    const indicator = headers[2].find('.g-datatable__reorder-indicator')
    expect(indicator.classes()).toContain('g-datatable__reorder-indicator--before')
    await headers[2].trigger('drop')
    expect(wrapper.findAll('.g-datatable__header-cell').map(th => th.text())).toEqual(['Price', 'Name', 'Stock'])
    const event = wrapper.emitted('column-reorder')?.[0]?.[0] as any
    expect(event.dragIndex).toBe(0)
    expect(event.dropIndex).toBe(1)
  })

  it('reorderableColumns：相邻原地投放不换序不发事件，离开表头隐藏指示器', async () => {
    const wrapper = mountTable({ reorderableColumns: true })
    const headers = wrapper.findAll('.g-datatable__header-cell')
    await headers[0].trigger('dragstart')
    mockRect(headers[1].element, 100, 100)
    await headers[1].trigger('dragover', { clientX: 110 })
    expect(headers[1].find('.g-datatable__reorder-indicator').exists()).toBe(true)
    expect(headers[1].find('.g-datatable__reorder-indicator').classes()).toContain('g-datatable__reorder-indicator--before')
    await headers[1].trigger('dragleave')
    expect(headers[1].find('.g-datatable__reorder-indicator').exists()).toBe(false)
    // 拖回自身不显示指示器
    await headers[0].trigger('dragover', { clientX: 20 })
    expect(headers[0].find('.g-datatable__reorder-indicator').exists()).toBe(false)
    await headers[1].trigger('dragover', { clientX: 110 })
    await headers[1].trigger('drop')
    expect(wrapper.emitted('column-reorder')).toBeUndefined()
    expect(wrapper.findAll('.g-datatable__header-cell').map(th => th.text())).toEqual(['Name', 'Price'])
  })

  it('reorderableColumns：关闭时不显示可拖类，冻结列不接受投放，交互控件起拖被忽略', async () => {
    const plain = mountTable()
    expect(plain.findAll('.g-datatable__header-cell')[0].classes()).not.toContain('g-datatable__header-cell--reorderable')
    expect(plain.findAll('.g-datatable__header-cell')[0].attributes('draggable')).toBeUndefined()

    const wrapper = mountTable({ reorderableColumns: true }, () => [
      h(GColumn, { field: 'name', header: 'Name' }),
      h(GColumn, { field: 'price', header: 'Price', frozen: true })
    ])
    const headers = wrapper.findAll('.g-datatable__header-cell')
    // 从交互控件起拖不启动列拖
    const probe = document.createElement('input')
    headers[0].element.appendChild(probe)
    probe.dispatchEvent(new Event('dragstart', { bubbles: true, cancelable: true }))
    await nextTick()
    mockRect(headers[1].element, 100, 100)
    await headers[1].trigger('dragover', { clientX: 180 })
    expect(headers[1].find('.g-datatable__reorder-indicator').exists()).toBe(false)

    await headers[0].trigger('dragstart')
    await headers[1].trigger('dragover', { clientX: 180 })
    expect(headers[1].find('.g-datatable__reorder-indicator').exists()).toBe(false)
    await headers[1].trigger('drop')
    expect(wrapper.emitted('column-reorder')).toBeUndefined()
  })

  it('rowReorder 手柄列：拖拽行发 row-reorder（不改数据）', async () => {
    const wrapper = mountTable(undefined, () => [
      h(GColumn, { rowReorder: true, style: 'width: 3rem' }),
      h(GColumn, { field: 'name', header: 'Name' })
    ])
    const handles = wrapper.findAll('.g-datatable__reorder-handle')
    expect(handles).toHaveLength(4)
    expect(handles[0].attributes('draggable')).toBe('true')
    await handles[0].trigger('dragstart')
    const rows = wrapper.findAll('.g-datatable__row')
    await rows[2].trigger('dragover')
    await rows[2].trigger('drop')
    const event = wrapper.emitted('row-reorder')?.[0]?.[0] as any
    expect(event.dragIndex).toBe(0)
    expect(event.dropIndex).toBe(2)
    // 数据未变
    expect(wrapper.findAll('.g-datatable__row')[0].text()).toContain('Bamboo')
  })
})

describe('GDataTable 编辑', () => {
  it('单元格编辑：点击进编辑，Enter 提交 cell-edit-complete', async () => {
    const rows = products.map(item => ({ ...item }))
    const wrapper = mountTable({ value: rows, editMode: 'cell' }, () => [
      h(GColumn, { field: 'name', header: 'Name' }, {
        editor: ({ data }: any) =>
          h('input', {
            class: 'cell-editor',
            value: data.name,
            onInput: (event: Event) => {
              data.name = (event.target as HTMLInputElement).value
            }
          })
      })
    ])
    const cell = wrapper.findAll('.g-datatable__row')[0].findAll('.g-datatable__cell')[0]
    await cell.trigger('click')
    expect(wrapper.emitted('cell-edit-init')?.[0]?.[0]).toMatchObject({ field: 'name', index: 0 })
    const editor = wrapper.find('.cell-editor')
    expect(editor.exists()).toBe(true)
    await editor.setValue('Bamboo X')
    await cell.trigger('keydown.enter')
    const complete = wrapper.emitted('cell-edit-complete')?.[0]?.[0] as any
    expect(complete.newValue).toBe('Bamboo X')
    expect(complete.previousValue).toBe('Bamboo')
    expect(rows[0].name).toBe('Bamboo X')
    expect(wrapper.find('.cell-editor').exists()).toBe(false)
  })

  it('单元格编辑：Esc 取消发 cell-edit-cancel', async () => {
    const wrapper = mountTable({ editMode: 'cell' }, () => [
      h(GColumn, { field: 'name', header: 'Name' }, {
        editor: ({ data }: any) => h('input', { class: 'cell-editor', value: data.name })
      })
    ])
    const cell = wrapper.findAll('.g-datatable__row')[0].findAll('.g-datatable__cell')[0]
    await cell.trigger('click')
    expect(wrapper.find('.cell-editor').exists()).toBe(true)
    await cell.trigger('keydown.esc')
    expect(wrapper.emitted('cell-edit-cancel')?.[0]?.[0]).toMatchObject({ field: 'name', index: 0 })
    expect(wrapper.find('.cell-editor').exists()).toBe(false)
  })

  it('行编辑：init → 编辑副本 → save 携带 newData；cancel 不改数据', async () => {
    const rows = products.map(item => ({ ...item }))
    const wrapper = mountTable({ value: rows, editMode: 'row' }, () => [
      h(GColumn, { rowEditor: true }),
      h(GColumn, { field: 'name', header: 'Name' }, {
        editor: ({ data }: any) =>
          h('input', {
            class: 'row-editor',
            value: data.name,
            onInput: (event: Event) => {
              data.name = (event.target as HTMLInputElement).value
            }
          })
      })
    ])
    const editButtons = wrapper.findAll('.g-datatable__row-editor-button')
    expect(editButtons).toHaveLength(4)
    await editButtons[0].trigger('click')
    expect(wrapper.emitted('row-edit-init')?.[0]?.[0]).toMatchObject({ index: 0 })
    expect(wrapper.emitted('update:editingRows')?.[0]).toEqual([['1']])

    const editor = wrapper.find('.row-editor')
    expect(editor.exists()).toBe(true)
    await editor.setValue('Bamboo Y')
    // 副本编辑，原数据未变
    expect(rows[0].name).toBe('Bamboo')

    const buttons = wrapper.findAll('.g-datatable__row-editor-button')
    // 编辑态：save + cancel 两个按钮
    expect(buttons.length).toBeGreaterThanOrEqual(2)
    await buttons[0].trigger('click')
    const save = wrapper.emitted('row-edit-save')?.[0]?.[0] as any
    expect(save.index).toBe(0)
    expect(save.newData.name).toBe('Bamboo Y')
    expect(save.data.name).toBe('Bamboo')
    expect(wrapper.find('.row-editor').exists()).toBe(false)

    // cancel 路径（编辑第 2 行：按钮序为 行0编辑 / 行1保存 / 行1取消 / …）
    await wrapper.findAll('.g-datatable__row-editor-button')[1].trigger('click')
    await wrapper.find('.row-editor').setValue('Zzz')
    await wrapper.findAll('.g-datatable__row-editor-button')[2].trigger('click')
    expect(wrapper.emitted('row-edit-cancel')?.[0]?.[0]).toMatchObject({ index: 1 })
    expect(rows[1].name).toBe('Watch')
  })
})

describe('GDataTable 导出 / 状态 / 右键 / 虚拟滚动 / 冻结', () => {
  it('exportCSV 下载全部行；selectionOnly 导出选中行', async () => {
    const blobs: Blob[] = []
    ;(URL as any).createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob)
      return 'blob:mock'
    })
    ;(URL as any).revokeObjectURL = vi.fn()
    const downloads: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloads.push(this.download)
    })

    const wrapper = mountTable({ exportFilename: 'products' })
    ;(wrapper.vm as any).exportCSV()
    expect(downloads).toEqual(['products.csv'])
    expect(await blobs[0].text()).toBe('Name,Price\r\nBamboo,65\r\nWatch,12\r\nShirt,30\r\nPants,44')

    const selected = [products[1]]
    const wrapper2 = mountTable({ selection: selected, selectionMode: 'multiple' })
    ;(wrapper2.vm as any).exportCSV({ selectionOnly: true })
    expect(await blobs[1].text()).toBe('Name,Price\r\nWatch,12')
  })

  it('stateStorage=session：排序写入存储，重挂载恢复并发 state-restore', async () => {
    const wrapper = mountTable({ stateStorage: 'session', stateKey: 'adv' })
    await wrapper.findAll('.g-datatable__header-cell')[0].trigger('click')
    await nextTick()
    const raw = window.sessionStorage.getItem('g-datatable-state-adv')
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!).sortField).toBe('name')
    expect(wrapper.emitted('state-save')).toBeTruthy()
    wrapper.unmount()

    const restored = mountTable({ stateStorage: 'session', stateKey: 'adv' })
    await nextTick()
    expect(restored.emitted('state-restore')).toBeTruthy()
    expect(restored.findAll('.g-datatable__header-cell')[0].attributes('aria-sort')).toBe('ascending')
    // 恢复排序后行顺序：Bamboo 开头（asc by name → Bamboo, Pants, Shirt, Watch）
    expect(restored.findAll('.g-datatable__row')[1].text()).toContain('Pants')
  })

  it('contextMenu：右键行更新 contextMenuSelection 并阻止默认菜单', async () => {
    const wrapper = mountTable({ contextMenu: true })
    const row = wrapper.findAll('.g-datatable__row')[1]
    await row.trigger('contextmenu')
    expect(wrapper.emitted('update:contextMenuSelection')?.[0]).toEqual([products[1]])
    expect(wrapper.emitted('row-contextmenu')?.[0]?.[0]).toMatchObject({ index: 1 })
  })

  it('virtualScrollerOptions：spacer 占位 + 滚动切片 + lazy-load', async () => {
    const bigRows = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}`, price: i }))
    const wrapper = mountTable(
      {
        value: bigRows,
        scrollable: true,
        scrollHeight: '200px',
        virtualScrollerOptions: { itemSize: 40, numToleratedItems: 0, lazy: true }
      },
      () => [h(GColumn, { field: 'name', header: 'Name' })]
    )
    const scrollEl = wrapper.find('.g-datatable__scroll').element as HTMLElement
    Object.defineProperty(scrollEl, 'clientHeight', { value: 200, configurable: true })
    // 初始渲染被虚拟化：行数远小于 100
    const initialRows = wrapper.findAll('.g-datatable__row')
    expect(initialRows.length).toBeLessThan(20)
    expect(wrapper.findAll('.g-datatable__spacer-row').length).toBeGreaterThanOrEqual(1)

    scrollEl.scrollTop = 3800
    await wrapper.find('.g-datatable__scroll').trigger('scroll')
    await nextTick()
    const texts = wrapper.findAll('.g-datatable__row').map(row => row.text())
    expect(texts.some(text => text.includes('Item 100'))).toBe(true)
    expect(wrapper.emitted('lazy-load')).toBeTruthy()
  })

  it('frozenValue 行置顶渲染并带冻结类', () => {
    const wrapper = mountTable({ frozenValue: [{ id: 99, name: 'Frozen Row', price: 0 }] })
    const rows = wrapper.findAll('.g-datatable__row')
    expect(rows[0].classes()).toContain('g-datatable__row--frozen')
    expect(rows[0].text()).toContain('Frozen Row')
    expect(rows).toHaveLength(5)
  })

  it('冻结行渲染在独立 tbody 且位于主 tbody 之前，scrollable 时按表头高度写入吸附 top', async () => {
    const wrapper = mountTable({ frozenValue: [products[0]], scrollable: true, scrollHeight: '200px' })
    await nextTick()
    const tbodies = wrapper.findAll('tbody')
    expect(tbodies[0].classes()).toContain('g-datatable__frozen-tbody')
    expect(tbodies[1].classes()).toContain('g-datatable__tbody')
    expect(tbodies[0].findAll('.g-datatable__row--frozen')).toHaveLength(1)
    expect(tbodies[1].find('.g-datatable__row--frozen').exists()).toBe(false)
    expect(wrapper.classes()).toContain('g-datatable--scroll-y')

    // happy-dom 的 offsetHeight 是实例自有属性，改写后触发更新让吸附 top 重新同步
    const thead = wrapper.find('.g-datatable__thead').element as HTMLElement
    ;(thead as any).offsetHeight = 48
    await wrapper.setProps({ frozenValue: [{ ...products[0] }] })
    await nextTick()
    expect(wrapper.find('.g-datatable__frozen-tbody').attributes('style')).toContain('top: 48px')
  })

  it('未提供 frozenValue 时不渲染冻结 tbody，非滚动表格不带 scroll-y 吸附类', () => {
    const wrapper = mountTable()
    expect(wrapper.find('.g-datatable__frozen-tbody').exists()).toBe(false)
    expect(wrapper.classes()).not.toContain('g-datatable--scroll-y')
  })
})

describe('GDataTable W6 补齐：compareSelectionBy / selectAll / loadingIcon / 列样式 / 冻结偏移', () => {
  it('compareSelectionBy=deepEquals 按深比较命中选择；equals 仅引用相等', async () => {
    const selection = [{ id: 1, name: 'Bamboo', price: 65 }]
    const deep = mountTable({ selection, selectionMode: 'multiple', compareSelectionBy: 'deepEquals', dataKey: undefined })
    // dataKey 关闭后走深比较：内容相同即选中
    expect(deep.findAll('.g-datatable__row')[0].classes()).toContain('g-datatable__row--selected')

    const ref = mountTable({ selection, selectionMode: 'multiple', compareSelectionBy: 'equals', dataKey: undefined })
    expect(ref.findAll('.g-datatable__row')[0].classes()).not.toContain('g-datatable__row--selected')
  })

  it('v-model:select-all 受控：置 true 全选、置 false 清空', async () => {
    const wrapper = mountTable({ selectionMode: 'multiple', selectAll: false })
    await wrapper.setProps({ selectAll: true })
    const updates = wrapper.emitted('update:selection')
    expect(updates).toBeTruthy()
    expect((updates![updates!.length - 1][0] as any[]).length).toBe(4)

    await wrapper.setProps({ selectAll: false })
    const after = wrapper.emitted('update:selection')!
    expect(after[after.length - 1][0]).toEqual([])
  })

  it('loadingIcon 自定义加载图标类', () => {
    const wrapper = mountTable({ loading: true, loadingIcon: 'fas fa-spinner' })
    const icon = wrapper.find('.g-datatable__loading-overlay .g-datatable__loading-icon')
    expect(icon.exists()).toBe(true)
    expect(icon.classes()).toContain('fas')
    expect(icon.classes()).toContain('fa-spinner')
  })

  it('列 style/class 应用到表头与表体单元格', () => {
    const wrapper = mountTable({}, () => [
      h(GColumn, { field: 'name', header: 'Name', style: { width: '200px' }, class: 'zz-col' }),
      h(GColumn, { field: 'price', header: 'Price' })
    ])
    const th = wrapper.findAll('.g-datatable__header-cell')[0]
    expect(th.classes()).toContain('zz-col')
    expect(th.attributes('style')).toContain('width: 200px')
    const firstRowCells = wrapper.findAll('.g-datatable__row')[0].findAll('.g-datatable__cell')
    expect(firstRowCells[0].classes()).toContain('zz-col')
    expect(firstRowCells[0].attributes('style')).toContain('width: 200px')
  })

  it('双左冻结列按显式宽度累计 sticky 偏移', () => {
    const wrapper = mountTable({}, () => [
      h(GColumn, { field: 'name', header: 'Name', frozen: true, style: { width: '100px' } }),
      h(GColumn, { field: 'price', header: 'Price', frozen: true, style: { width: '80px' } })
    ])
    const cells = wrapper.findAll('.g-datatable__row')[0].findAll('.g-datatable__cell')
    expect(cells[0].attributes('style')).toContain('left: 0px')
    expect(cells[1].attributes('style')).toContain('left: 100px')
    const heads = wrapper.findAll('.g-datatable__header-cell')
    expect(heads[1].attributes('style')).toContain('left: 100px')
  })

  it('模板裸写布尔属性（sortable/frozen/expander/selection-mode）归一为 true', () => {
    const wrapper = mount(
      defineComponent({
        components: { GDataTable, GColumn },
        template: `
          <GDataTable :value="rows" data-key="id">
            <GColumn selection-mode="multiple" />
            <GColumn field="name" header="Name" sortable frozen style="width: 120px" />
            <GColumn field="price" header="Price" />
            <GColumn expander />
          </GDataTable>
        `,
        data: () => ({ rows: products })
      }),
      { global: { plugins: [i18n] } }
    )
    // selection-mode：表头全选 checkbox + 每行 checkbox
    expect(wrapper.find('.g-datatable__checkbox').exists()).toBe(true)
    expect(wrapper.findAll('.g-datatable__selection-cell').length).toBeGreaterThan(1)
    // sortable：排序图标
    expect(wrapper.find('.g-datatable__sort-icon').exists()).toBe(true)
    // frozen：冻结类 + sticky 偏移（首个冻结列 left: 0px）
    const heads = wrapper.findAll('.g-datatable__header-cell')
    expect(heads[1].classes()).toContain('g-datatable__header-cell--frozen')
    expect(heads[1].attributes('style')).toContain('left: 0px')
    // expander：行内展开按钮
    expect(wrapper.find('.g-datatable__row-toggler').exists()).toBe(true)
  })
})

describe('GDataTable 冻结行与 flex 滚动', () => {
  it('frozenRow 通过 body 插槽 scope 暴露', () => {
    const scopes: any[] = []
    const wrapper = mountTable({ frozenValue: [products[0]] }, () => [
      h(GColumn, { field: 'name', header: 'Name' }, {
        body: (scope: any) => {
          scopes.push(scope)
          return h('span', scope.data.name)
        }
      })
    ])
    expect(scopes[0].frozenRow).toBe(true)
    expect(scopes[0].data).toEqual(products[0])
    expect(scopes[1].frozenRow).toBe(false)
    // 冻结行类名仍在
    expect(wrapper.find('.g-datatable__row').classes()).toContain('g-datatable__row--frozen')
  })

  it('scrollHeight="flex" 输出 flex 类且不写 maxHeight', () => {
    const wrapper = mountTable({ scrollable: true, scrollHeight: 'flex' })
    expect(wrapper.classes()).toContain('g-datatable--flex')
    const scroll = wrapper.find('.g-datatable__scroll')
    expect((scroll.element as HTMLElement).style.maxHeight).toBe('')
  })

  it('数字高度仍写 maxHeight', () => {
    const wrapper = mountTable({ scrollable: true, scrollHeight: '240px' })
    expect(wrapper.classes()).not.toContain('g-datatable--flex')
    const scroll = wrapper.find('.g-datatable__scroll')
    expect((scroll.element as HTMLElement).style.maxHeight).toBe('240px')
  })
})
