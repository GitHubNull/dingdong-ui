/**
 * GDataTable 内部上下文：根组件创建，表头/表体/表尾子组件注入。
 */
import type { ComputedRef, InjectionKey, Ref, Slots } from 'vue'
import type { ColumnProps, DataTableProps } from '../types'
import type { GColumnInstance } from './columnRegistry'
import type { useDataTableEditing } from './composables/useDataTableEditing'
import type { useDataTableReorder } from './composables/useDataTableReorder'
import type { useDataTableColumnSelection } from './composables/useDataTableColumnSelection'
import type { useDataTableResize } from './composables/useDataTableResize'
import type { useDataTableSelection } from './composables/useDataTableSelection'
import type { UseDataTableKeyboard } from './composables/useDataTableKeyboard'
import type { UseDataTableState } from './composables/useDataTableState'
import type { FlatRow } from './dataTableRows'
import type { useDensity } from '../../../composables/useDensity'

export interface HeaderRowModel {
  uid: number
  cells: GColumnInstance[]
}

export interface DataTableContext {
  props: DataTableProps
  density: ReturnType<typeof useDensity<'container'>>
  state: UseDataTableState
  selectionApi: ReturnType<typeof useDataTableSelection>
  keyboard: UseDataTableKeyboard
  editing: ReturnType<typeof useDataTableEditing>
  resize: ReturnType<typeof useDataTableResize>
  reorder: ReturnType<typeof useDataTableReorder>
  columnSelection: ReturnType<typeof useDataTableColumnSelection>
  scrollEl: Ref<HTMLElement | null>
  emitEvent: (event: string, ...args: any[]) => void
  bodyColumns: ComputedRef<GColumnInstance[]>
  /** 冻结列 sticky 偏移（键为列 props 对象） */
  frozenOffsets: ComputedRef<Map<object, number>>
  headerGroupRows: ComputedRef<HeaderRowModel[]>
  footerGroupRows: ComputedRef<HeaderRowModel[]>
  flatRows: ComputedRef<FlatRow[]>
  /** 当前页数据行（供全选/导出） */
  pagedRows: ComputedRef<any[]>
  totalRecordsComputed: ComputedRef<number>
  totalColspan: ComputedRef<number>
  groupFields: ComputedRef<(string | ((data: any) => any))[]>
  slots: Slots
  columnKey: (column: ColumnProps, uid: number) => string
  isGroupFieldColumn: (column: ColumnProps) => boolean
  handleRowClick: (event: MouseEvent, row: any, index: number) => void
  handleRowDblClick: (event: MouseEvent, row: any, index: number) => void
  handleRowContextMenu: (event: MouseEvent, row: any, index: number) => void
  isContextSelected: (row: any) => boolean
}

export const G_DATA_TABLE_CONTEXT: InjectionKey<DataTableContext> = Symbol('g-data-table-context')
