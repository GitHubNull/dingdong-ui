import { ref, watch } from 'vue'
import type { DataTableFilterMeta, SortOrder, TreeTableProps } from '../types'
import { cloneFilters } from './dataTableFilter'
import { resolveInitialSortState, toggleMultiSort, toggleSingleSort } from './dataTableSort'

/** TreeTable 分页、排序、筛选受控镜像。 */
export function useTreeTableState(props: TreeTableProps, emit: (event: string, ...args: any[]) => void) {
  const first = ref(props.first ?? 0)
  const rows = ref(props.rows ?? 0)
  const sortState = ref(resolveInitialSortState(props))
  const filters = ref<DataTableFilterMeta>(cloneFilters(props.filters))
  watch(() => props.first, value => { first.value = value ?? 0 })
  watch(() => props.rows, value => { rows.value = value ?? 0 })
  watch(() => props.filters, value => { filters.value = cloneFilters(value) }, { deep: true })
  watch(() => [props.sortField, props.sortOrder, props.multiSortMeta], () => {
    sortState.value = resolveInitialSortState(props)
  }, { deep: true })

  function onPage(event: { first: number; rows: number }): void {
    first.value = event.first
    rows.value = event.rows
    emit('update:first', event.first)
    emit('update:rows', event.rows)
    emit('page', event)
  }
  function onSort(originalEvent: Event, field: string | ((data: any) => any)): void {
    const removable = props.removableSort ?? false
    const change = props.sortMode === 'multiple'
      ? toggleMultiSort(sortState.value, field, removable, (props.defaultSortOrder as SortOrder) ?? 1)
      : toggleSingleSort(sortState.value, field, removable, (props.defaultSortOrder as SortOrder) ?? 1)
    sortState.value = { ...change }
    emit('update:sortField', change.sortField)
    emit('update:sortOrder', change.sortOrder)
    emit('update:multiSortMeta', change.multiSortMeta)
    emit('sort', { originalEvent, ...change })
  }
  function updateFilters(next: DataTableFilterMeta, originalEvent?: Event): void {
    filters.value = next
    emit('update:filters', next)
    emit('filter', { originalEvent, filters: next })
  }
  return { first, rows, sortState, filters, onPage, onSort, updateFilters }
}
