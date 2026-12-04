/**
 * GTreeTable 内部上下文：根组件组装，Head/Row 消费。
 */
import type { ComputedRef, InjectionKey, Ref, Slots } from 'vue'
import type {
  DataTableFilterMeta,
  DataTableSortMeta,
  SortOrder,
  TreeExpandedKeys,
  TreeNode,
  TreeSelectionKeys,
  TreeTableProps
} from '../types'
import type { GColumnInstance } from './columnRegistry'
import type { UseDataTableResize } from './composables/useDataTableResize'
import type { UseTreeTableKeyboard } from './composables/useTreeTableKeyboard'
import type { FlatTreeNode } from './treeUtils'
import type { SortState } from './dataTableSort'

export interface TreeTableContext {
  props: TreeTableProps
  slots: Slots
  first: Ref<number>
  rows: Ref<number>
  sortState: Ref<SortState>
  filters: Ref<DataTableFilterMeta>
  expanded: Ref<TreeExpandedKeys>
  selection: Ref<TreeSelectionKeys>
  bodyColumns: ComputedRef<GColumnInstance[]>
  /** 冻结列 sticky 偏移（键为列 props 对象） */
  frozenOffsets: ComputedRef<Map<object, number>>
  firstDataColumnUid: ComputedRef<number | null>
  flatNodes: ComputedRef<FlatTreeNode[]>
  totalColspan: ComputedRef<number>
  totalRecordsComputed: ComputedRef<number>
  resize: UseDataTableResize
  keyboard: UseTreeTableKeyboard
  onPage: (event: { first: number; rows: number }) => void
  onSort: (originalEvent: Event, field: string | ((data: any) => any)) => void
  updateFilters: (next: DataTableFilterMeta, originalEvent?: Event) => void
  isExpanded: (key: string) => boolean
  toggleExpand: (flat: FlatTreeNode) => void
  isSelected: (key: string) => boolean
  isPartialSelected: (key: string) => boolean
  onRowClick: (event: MouseEvent, flat: FlatTreeNode) => void
  onRowDblClick: (event: MouseEvent, flat: FlatTreeNode) => void
  onRowContextMenu: (event: MouseEvent, flat: FlatTreeNode) => void
  isContextSelected: (flat: FlatTreeNode) => boolean
  onCheckToggle: (event: Event, flat: FlatTreeNode) => void
  emitEvent: (event: string, ...args: any[]) => void
  columnKey: (column: { columnKey?: string; field?: any }, uid: number) => string
}

export const G_TREE_TABLE_CONTEXT: InjectionKey<TreeTableContext> = Symbol('g-treetable-context')

export type { DataTableSortMeta, SortOrder, TreeNode }
