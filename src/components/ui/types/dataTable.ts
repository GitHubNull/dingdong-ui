/**
 * DingdongUI PrimeVue 风格表格组件类型（GDataTable / GColumn / GColumnGroup）
 *
 * 与既有 Ant 风格 TableColumn/TableProps（GTable）并存，互不影响。
 */
import type { ContainerDensity } from './density'
import type { DragCursor } from './display'
import type { PageEvent } from './navigation'
import type { VirtualScrollerProps } from './dataViews'

export type SortOrder = 1 | 0 | -1

export interface SortMeta {
  field: string | ((data: any) => any)
  order: SortOrder | null
}

export type DataTableSortMeta = SortMeta

export type DataTableSortMode = 'single' | 'multiple'
export type DataTableSelectionMode = 'single' | 'multiple'
export type DataTableCompareSelectionBy = 'deepEquals' | 'equals'
export type DataTableColumnResizeMode = 'fit' | 'expand'
export type DataTableRowGroupMode = 'subheader' | 'rowspan'
export type DataTableEditMode = 'cell' | 'row'
export type DataTableStateStorage = 'session' | 'local'
export type DataTableFilterDisplay = 'row' | 'menu'
export type DataTablePaginatorPosition = 'top' | 'bottom' | 'both'
export type DataTableSize = 'small' | 'large'
export type ColumnSelectionMode = 'single' | 'multiple'
export type ColumnAlignFrozen = 'left' | 'right'
export type ColumnGroupType = 'header' | 'footer'

export interface FilterConstraint {
  value: any
  matchMode: string
}

export type FilterOperator = 'and' | 'or'

export interface FilterMeta {
  operator?: FilterOperator
  constraints?: FilterConstraint[]
}

export type DataTableFilterMeta = Record<string, FilterMeta | FilterConstraint | undefined> & {
  global?: FilterConstraint
}

/** 展开/编辑行集合：dataKey 映射或数据行数组（PrimeVue 双形态） */
export type DataTableExpandedRows = Record<string, boolean> | any[]
export type DataTableEditingRows = Record<string, boolean> | any[]

export interface ColumnProps {
  density?: ContainerDensity
  columnKey?: string
  field?: string | ((data: any) => any)
  sortField?: string | ((data: any) => any)
  filterField?: string | ((data: any) => any)
  dataType?: string
  sortable?: boolean
  header?: string
  footer?: string
  style?: string | Record<string, any>
  class?: string | string[] | Record<string, boolean>
  headerStyle?: string | Record<string, any>
  headerClass?: string | string[] | Record<string, boolean>
  bodyStyle?: string | Record<string, any>
  bodyClass?: string | string[] | Record<string, boolean>
  footerStyle?: string | Record<string, any>
  footerClass?: string | string[] | Record<string, boolean>
  showFilterMenu?: boolean
  showFilterOperator?: boolean
  showClearButton?: boolean
  showApplyButton?: boolean
  showFilterMatchModes?: boolean
  showAddButton?: boolean
  filterMatchModeOptions?: { label: string; value: string }[]
  maxConstraints?: number
  excludeGlobalFilter?: boolean
  filterHeaderStyle?: string | Record<string, any>
  filterHeaderClass?: string | string[] | Record<string, boolean>
  filterMenuStyle?: string | Record<string, any>
  filterMenuClass?: string | string[] | Record<string, boolean>
  selectionMode?: ColumnSelectionMode
  expander?: boolean
  colspan?: number
  rowspan?: number
  rowReorder?: boolean
  rowReorderIcon?: string
  reorderableColumn?: boolean
  rowEditor?: boolean
  frozen?: boolean
  alignFrozen?: ColumnAlignFrozen
  exportable?: boolean
  exportHeader?: string
  exportFooter?: string
  filterMatchMode?: string
  hidden?: boolean
}

export interface ColumnGroupProps {
  density?: ContainerDensity
  type?: ColumnGroupType
}

export interface DataTableProps {
  density?: ContainerDensity
  value?: any[] | null
  dataKey?: string | ((data: any) => any)
  rows?: number
  first?: number
  totalRecords?: number
  paginator?: boolean
  paginatorPosition?: DataTablePaginatorPosition
  alwaysShowPaginator?: boolean
  paginatorTemplate?: string
  pageLinkSize?: number
  rowsPerPageOptions?: number[]
  currentPageReportTemplate?: string
  lazy?: boolean
  loading?: boolean
  loadingIcon?: string
  sortField?: string | ((data: any) => any) | null
  sortOrder?: SortOrder | null
  nullSortOrder?: number
  defaultSortOrder?: number
  multiSortMeta?: DataTableSortMeta[]
  sortMode?: DataTableSortMode
  removableSort?: boolean
  filters?: DataTableFilterMeta
  filterDisplay?: DataTableFilterDisplay
  globalFilterFields?: (string | ((data: any) => any))[]
  filterLocale?: string
  selection?: any
  selectionMode?: DataTableSelectionMode
  compareSelectionBy?: DataTableCompareSelectionBy
  metaKeySelection?: boolean
  contextMenu?: boolean
  contextMenuSelection?: any
  selectAll?: any
  rowHover?: boolean
  csvSeparator?: string
  exportFilename?: string
  exportFunction?: (options: { data: any[]; field: string }) => any
  resizableColumns?: boolean
  columnResizeMode?: DataTableColumnResizeMode
  reorderableColumns?: boolean
  /** 行拖拽切换为「选中整行后任意单元格拖动」模式（与 row-reorder 手柄列互斥，先配置先生效） */
  rowReorderSelection?: boolean
  /** 开启整列选中（整列高亮 + 左键/右键选列 + 选中列拖拽换序） */
  columnSelectable?: boolean
  /** 选中的列 key 数组（受控，v-model:column-selection）；不传则内部维护 */
  columnSelection?: string[]
  /** 右键直接选中当前列（Ctrl/Meta+右键加选/取消多选）；与 sortable 左键排序不冲突 */
  columnSelectOnContextMenu?: boolean
  /** 拖拽提示光标（表级统一：列头/行手柄/选中整行/选中整列；默认 move 四向箭头，可配 grab/grabbing 手形或任意合法 CSS cursor 值） */
  dragCursor?: DragCursor
  expandedRows?: DataTableExpandedRows
  expandedRowIcon?: string
  collapsedRowIcon?: string
  rowGroupMode?: DataTableRowGroupMode
  groupRowsBy?: string | string[] | ((data: any) => any)
  expandableRowGroups?: boolean
  expandedRowGroups?: DataTableExpandedRows
  stateStorage?: DataTableStateStorage
  stateKey?: string
  editMode?: DataTableEditMode
  editingRows?: DataTableEditingRows
  emptyMessage?: string
  rowClass?: (data: any, index: number) => any
  rowStyle?: (data: any, index: number) => any
  scrollable?: boolean
  scrollHeight?: string
  virtualScrollerOptions?: Partial<VirtualScrollerProps>
  frozenValue?: any[] | null
  showHeaders?: boolean
  showGridlines?: boolean
  stripedRows?: boolean
  highlightOnSelect?: boolean
  size?: DataTableSize
  tableStyle?: string | Record<string, any>
  tableClass?: string | string[] | Record<string, boolean>
  tableProps?: Record<string, any>
  filterInputProps?: Record<string, any>
  filterButtonProps?: Record<string, any>
  editButtonProps?: Record<string, any>
  /** 行键盘导航（↑/↓/Home/End/PageUp/PageDown/Space/Enter/Shift 区间）；虚拟滚动时自动禁用 */
  keyboardNavigation?: boolean
}

export interface SortEvent {
  originalEvent: Event
  sortField: string | ((data: any) => any) | null
  sortOrder: SortOrder | null
  multiSortMeta: DataTableSortMeta[] | null
}

export interface FilterEvent {
  originalEvent?: Event
  filters: DataTableFilterMeta
}

export interface RowSelectEvent {
  originalEvent?: Event
  data: any
  index: number
  type: 'row' | 'all'
}

export type RowUnselectEvent = RowSelectEvent

export interface RowExpandEvent {
  data: any
  index: number
}

export type RowCollapseEvent = RowExpandEvent

export interface RowReorderEvent {
  originalEvent: Event
  dragIndex: number
  dropIndex: number
  /** selection 模式：整块移动的选中行 dataIndex（升序）；handle 模式不传 */
  mode?: 'handle' | 'selection'
  rowIndexes?: number[]
  insertIndex?: number
}

export interface ColumnReorderEvent {
  originalEvent: Event
  dragIndex: number
  dropIndex: number
  column: ColumnProps
  /** selection 模式：整块移动的选中列索引（可见列顺序，升序）；列头拖拽不传 */
  mode?: 'selection'
  columnIndexes?: number[]
  insertIndex?: number
}

export interface ColumnContextMenuEvent {
  originalEvent: MouseEvent
  column: ColumnProps
  columnKey: string
}

export interface ColumnResizeEndEvent {
  originalEvent: Event
  delta: number
  column: ColumnProps
}

export interface ContextMenuEvent {
  originalEvent: Event
  data: any
}

export interface StateSaveEvent {
  state: Record<string, any>
}

export type StateRestoreEvent = StateSaveEvent

export interface CellEditInitEvent {
  data: any
  field: string
  index: number
}

export interface CellEditCompleteEvent extends CellEditInitEvent {
  newValue: any
  previousValue: any
}

export type CellEditCancelEvent = CellEditInitEvent

export interface RowEditInitEvent {
  data: any
  index: number
}

export interface RowEditSaveEvent extends RowEditInitEvent {
  newData: any
}

export type RowEditCancelEvent = RowEditInitEvent

export type { PageEvent }
