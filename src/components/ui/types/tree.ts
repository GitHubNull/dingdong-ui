/**
 * DingdongUI PrimeVue 风格树组件类型（GTree / GTreeTable / GOrganizationChart）
 *
 * 值类型复用既有 display.ts 的 TreeNode（索引签名结构兼容 key/label/data/children）。
 * 注意：display.ts 中的旧 TreeProps（Ant 风格）保持不动，本文件使用新命名。
 */
import type { TreeNode } from './display'
import type {
  DataTableColumnResizeMode,
  DataTableFilterMeta,
  DataTablePaginatorPosition,
  DataTableSize,
  DataTableSortMeta,
  SortOrder
} from './dataTable'

export type TreeSelectionMode = 'single' | 'multiple' | 'checkbox'
export type TreeFilterMode = 'lenient' | 'strict'
export type TreeLoadingMode = 'mask' | 'icon'

export interface TreeSelectionState {
  checked?: boolean
  partialChecked?: boolean
}

export type TreeSelectionKeys = Record<string, TreeSelectionState>
export type TreeExpandedKeys = Record<string, boolean>

export interface TreeViewProps {
  value?: TreeNode[]
  expandedKeys?: TreeExpandedKeys
  selectionKeys?: TreeSelectionKeys
  selectionMode?: TreeSelectionMode
  metaKeySelection?: boolean
  loading?: boolean
  loadingIcon?: string
  loadingMode?: TreeLoadingMode
  filter?: boolean
  filterBy?: string | ((node: TreeNode) => any)
  filterMode?: TreeFilterMode
  filterPlaceholder?: string
  filterLocale?: string
  highlightOnSelect?: boolean
  scrollHeight?: string
  draggableNodes?: boolean
  droppableNodes?: boolean
  draggableScope?: string | string[]
  droppableScope?: string | string[]
  validateDrop?: boolean
  ariaLabel?: string
  ariaLabelledby?: string
  /** 节点键盘导航（↑/↓/Home/End/←/→/Space/Enter） */
  keyboardNavigation?: boolean
}

export interface TreeNodeEvent {
  originalEvent?: Event
  node: TreeNode
}

/** dropPosition：-1 之前 / 0 内部 / 1 之后（PrimeVue 同款） */
export interface TreeNodeDropEvent {
  originalEvent?: DragEvent
  value?: TreeNode[]
  dragNode: TreeNode | null
  dropNode: TreeNode
  dropPosition: -1 | 0 | 1
  index: number
  /** validateDrop 模式下由监听方调用以提交移动 */
  accept?: () => void
}

export type TreeTableExpandedKeys = TreeExpandedKeys
export type TreeTableSelectionKeys = TreeSelectionKeys
export type TreeTableSortMeta = DataTableSortMeta
export type TreeTableFilterMeta = DataTableFilterMeta
export type TreeTableSelectionMode = TreeSelectionMode
export type TreeTableLoadingMode = TreeLoadingMode

export interface TreeTableProps {
  density?: import('./density').ContainerDensity
  value?: TreeNode[]
  dataKey?: string | ((data: any) => any)
  expandedKeys?: TreeTableExpandedKeys
  selectionKeys?: TreeTableSelectionKeys
  selectionMode?: TreeTableSelectionMode
  metaKeySelection?: boolean
  contextMenu?: boolean
  contextMenuSelection?: any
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
  loadingMode?: TreeTableLoadingMode
  rowHover?: boolean
  autoLayout?: boolean
  sortField?: string | ((data: any) => any) | null
  sortOrder?: SortOrder | null
  defaultSortOrder?: number
  multiSortMeta?: TreeTableSortMeta[]
  sortMode?: 'single' | 'multiple'
  removableSort?: boolean
  filters?: TreeTableFilterMeta
  filterMode?: TreeFilterMode
  filterLocale?: string
  resizableColumns?: boolean
  columnResizeMode?: DataTableColumnResizeMode
  indentation?: number
  showGridlines?: boolean
  scrollable?: boolean
  scrollHeight?: string
  size?: DataTableSize
  tableStyle?: string | Record<string, any>
  tableClass?: string | string[] | Record<string, boolean>
  tableProps?: Record<string, any>
  /** 行键盘导航（↑/↓/Home/End/PageUp/PageDown/←/→/Space/Enter/Shift 区间） */
  keyboardNavigation?: boolean
}

export interface TreeTableRowContext {
  node: TreeNode
  index: number
  level: number
  expanded: boolean
  selected: boolean
  partialSelected: boolean
}

export type OrganizationChartSelectionMode = 'single' | 'multiple' | 'checkbox'
export type OrganizationChartSelectionKeys = TreeSelectionKeys
export type OrganizationChartCollapsedKeys = Record<string, boolean>

export interface OrganizationChartProps {
  value?: TreeNode | TreeNode[]
  selectionKeys?: OrganizationChartSelectionKeys
  selectionMode?: OrganizationChartSelectionMode
  collapsible?: boolean
  collapsedKeys?: OrganizationChartCollapsedKeys
  selectable?: boolean
  gap?: number | number[]
}

export interface OrganizationChartNodeContext {
  node: TreeNode
  selected: boolean
  partialSelected: boolean
  collapsed: boolean
  toggleSelection: (event?: Event) => void
  labelClass: string | string[]
}
