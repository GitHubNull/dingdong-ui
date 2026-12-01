/**
 * GDataTable 受控状态镜像：分页 / 排序 / 筛选 / 展开（行与分组）。
 * 内部 ref 跟随 props，用户交互时发 update:* 与对应事件。
 */
import { ref, watch, type Ref } from 'vue'
import type {
  DataTableExpandedRows,
  DataTableFilterMeta,
  DataTableProps,
  DataTableSortMeta,
  PageEvent,
  SortEvent,
  SortOrder
} from '../../types'
import { cloneFilters } from '../dataTableFilter'
import { isRowExpanded as resolveRowExpanded, isRowGroupExpanded } from '../dataTableRows'
import { resolveInitialSortState, toggleMultiSort, toggleSingleSort, type SortState } from '../dataTableSort'
import { getItemKey } from '../listUtils'

export interface UseDataTableState {
  first: Ref<number>
  rows: Ref<number>
  sortState: Ref<SortState>
  filters: Ref<DataTableFilterMeta>
  expandedRows: Ref<DataTableExpandedRows>
  expandedRowGroups: Ref<DataTableExpandedRows>
  onPage: (event: PageEvent) => void
  onSort: (originalEvent: Event, field: string | ((data: any) => any)) => void
  updateFilters: (next: DataTableFilterMeta, originalEvent?: Event) => void
  isRowExpanded: (row: any, index: number) => boolean
  toggleRowExpansion: (row: any, index: number) => void
  isGroupExpanded: (groupValue: any) => boolean
  toggleGroupExpansion: (groupValue: any, originalEvent?: Event) => void
}

export function useDataTableState(
  props: DataTableProps,
  emit: (event: string, ...args: any[]) => void
): UseDataTableState {
  const first = ref(props.first ?? 0)
  const rows = ref(props.rows ?? 0)
  const sortState = ref<SortState>(resolveInitialSortState(props))
  const filters = ref<DataTableFilterMeta>(cloneFilters(props.filters))
  const expandedRows = ref<DataTableExpandedRows>(props.expandedRows ?? {})
  const expandedRowGroups = ref<DataTableExpandedRows>(props.expandedRowGroups ?? {})

  watch(() => props.first, value => {
    first.value = value ?? 0
  })
  watch(() => props.rows, value => {
    rows.value = value ?? 0
  })
  watch(
    () => props.filters,
    value => {
      filters.value = cloneFilters(value)
    },
    { deep: true }
  )
  watch(
    () => [props.sortField, props.sortOrder, props.multiSortMeta],
    () => {
      sortState.value = resolveInitialSortState(props)
    },
    { deep: true }
  )
  watch(
    () => props.expandedRows,
    value => {
      expandedRows.value = value ?? {}
    },
    { deep: true }
  )
  watch(
    () => props.expandedRowGroups,
    value => {
      expandedRowGroups.value = value ?? {}
    },
    { deep: true }
  )

  function onPage(event: PageEvent): void {
    first.value = event.first
    rows.value = event.rows
    emit('update:first', event.first)
    emit('update:rows', event.rows)
    emit('page', event)
  }

  function onSort(originalEvent: Event, field: string | ((data: any) => any)): void {
    const removable = props.removableSort ?? false
    const change =
      props.sortMode === 'multiple'
        ? toggleMultiSort(sortState.value, field, removable, (props.defaultSortOrder as SortOrder) ?? 1)
        : toggleSingleSort(sortState.value, field, removable, (props.defaultSortOrder as SortOrder) ?? 1)
    sortState.value = { ...change }
    emit('update:sortField', change.sortField)
    emit('update:sortOrder', change.sortOrder)
    emit('update:multiSortMeta', change.multiSortMeta)
    const event: SortEvent = {
      originalEvent,
      sortField: change.sortField,
      sortOrder: change.sortOrder,
      multiSortMeta: change.multiSortMeta
    }
    emit('sort', event)
  }

  function updateFilters(next: DataTableFilterMeta, originalEvent?: Event): void {
    filters.value = next
    emit('update:filters', next)
    emit('filter', { originalEvent, filters: next })
  }

  function isRowExpanded(row: any, index: number): boolean {
    return resolveRowExpanded(expandedRows.value, row, props.dataKey, index)
  }

  function isRowExpandedState(state: DataTableExpandedRows, row: any, index: number): boolean {
    return resolveRowExpanded(state, row, props.dataKey, index)
  }

  function toggleRowExpansion(row: any, index: number): void {
    const expanded = isRowExpandedState(expandedRows.value, row, index)
    let next: DataTableExpandedRows
    if (Array.isArray(expandedRows.value)) {
      next = expanded ? expandedRows.value.filter(item => item !== row) : [...expandedRows.value, row]
    } else {
      const key = String(getItemKey(row, index, props.dataKey))
      next = { ...expandedRows.value }
      if (expanded) delete next[key]
      else next[key] = true
    }
    expandedRows.value = next
    emit('update:expandedRows', next)
    emit(expanded ? 'row-collapse' : 'row-expand', { data: row, index })
  }

  function groupKeyOf(groupValue: any): string {
    return Array.isArray(groupValue) ? groupValue.join(',') : String(groupValue)
  }

  function isGroupExpanded(groupValue: any): boolean {
    return isRowGroupExpanded(expandedRowGroups.value, groupValue)
  }

  function toggleGroupExpansion(groupValue: any, originalEvent?: Event): void {
    const expanded = isGroupExpanded(groupValue)
    let next: DataTableExpandedRows
    if (Array.isArray(expandedRowGroups.value)) {
      next = expanded
        ? expandedRowGroups.value.filter(item => groupKeyOf(item) !== groupKeyOf(groupValue))
        : [...expandedRowGroups.value, groupValue]
    } else {
      const key = groupKeyOf(groupValue)
      next = { ...(expandedRowGroups.value as Record<string, boolean>) }
      if (expanded) delete next[key]
      else next[key] = true
    }
    expandedRowGroups.value = next
    emit('update:expandedRowGroups', next)
    emit(expanded ? 'rowgroup-collapse' : 'rowgroup-expand', { originalEvent, data: groupValue })
  }

  return {
    first,
    rows,
    sortState,
    filters,
    expandedRows,
    expandedRowGroups,
    onPage,
    onSort,
    updateFilters,
    isRowExpanded,
    toggleRowExpansion,
    isGroupExpanded,
    toggleGroupExpansion
  }
}
