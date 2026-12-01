/**
 * GDataTable 状态持久化：stateStorage(session|local) + stateKey。
 * 持久化分页/排序/筛选/选择/展开/列宽/列顺序；恢复时发 state-restore，保存发 state-save。
 */
import { onMounted, watch } from 'vue'
import type { DataTableProps } from '../../types'
import type { GColumnRegistry } from '../columnRegistry'
import type { UseDataTableState } from './useDataTableState'
import type { UseDataTableResize } from './useDataTableResize'
import { cloneFilters } from '../dataTableFilter'

export interface DataTablePersistedState {
  first?: number
  rows?: number
  sortField?: any
  sortOrder?: any
  multiSortMeta?: any
  filters?: any
  selection?: any
  expandedRows?: any
  columnWidths?: Record<string, number>
  columnOrder?: string[]
}

export interface UseDataTableStateStoreOptions {
  props: DataTableProps
  state: UseDataTableState
  registry: GColumnRegistry
  resize: UseDataTableResize
  columnKeyOf: (column: { columnKey?: string; field?: any }, uid: number) => string
  getSelection: () => any
  setSelection: (selection: any) => void
  emit: (event: string, ...args: any[]) => void
}

export function useDataTableStateStore(options: UseDataTableStateStoreOptions): { enabled: boolean } {
  const { props, state, registry, resize, emit } = options
  const enabled = !!props.stateStorage && !!props.stateKey
  if (!enabled) return { enabled: false }

  const storage: Storage = props.stateStorage === 'local' ? window.localStorage : window.sessionStorage
  const storageKey = `g-datatable-state-${props.stateKey}`

  function collectState(): DataTablePersistedState {
    const sortState = state.sortState.value
    return {
      first: state.first.value,
      rows: state.rows.value,
      sortField: sortState.sortField,
      sortOrder: sortState.sortOrder,
      multiSortMeta: sortState.multiSortMeta,
      filters: state.filters.value,
      selection: options.getSelection(),
      expandedRows: state.expandedRows.value,
      columnWidths: resize.columnWidths.value,
      columnOrder: registry.instances.value.map((instance, index) =>
        options.columnKeyOf(instance.props, index)
      )
    }
  }

  function saveState(): void {
    const snapshot = collectState()
    try {
      storage.setItem(storageKey, JSON.stringify(snapshot))
    } catch {
      return
    }
    emit('state-save', { state: snapshot })
  }

  function applyColumnOrder(order: string[]): void {
    const list = [...registry.instances.value]
    const rank = (instance: (typeof list)[number]): number => {
      const index = order.indexOf(options.columnKeyOf(instance.props, instance.uid))
      return index < 0 ? order.length : index
    }
    list.sort((a, b) => rank(a) - rank(b))
    list.forEach((instance, index) => {
      instance.order = index
    })
    registry.instances.value = list
  }

  onMounted(() => {
    let snapshot: DataTablePersistedState | null = null
    try {
      const raw = storage.getItem(storageKey)
      snapshot = raw ? (JSON.parse(raw) as DataTablePersistedState) : null
    } catch {
      snapshot = null
    }
    if (snapshot) {
      if (snapshot.first !== undefined) state.first.value = snapshot.first
      if (snapshot.rows !== undefined) state.rows.value = snapshot.rows
      if (snapshot.sortField !== undefined || snapshot.multiSortMeta !== undefined) {
        state.sortState.value = {
          sortField: snapshot.sortField ?? null,
          sortOrder: snapshot.sortOrder ?? null,
          multiSortMeta: snapshot.multiSortMeta ?? null
        }
      }
      if (snapshot.filters) state.filters.value = cloneFilters(snapshot.filters)
      if (snapshot.selection !== undefined) options.setSelection(snapshot.selection)
      if (snapshot.expandedRows) state.expandedRows.value = snapshot.expandedRows
      if (snapshot.columnWidths) resize.restoreWidths(snapshot.columnWidths)
      if (snapshot.columnOrder) applyColumnOrder(snapshot.columnOrder)
      emit('state-restore', { state: snapshot })
    }
    watch(
      () => [
        state.first.value,
        state.rows.value,
        state.sortState.value,
        state.filters.value,
        state.expandedRows.value,
        resize.columnWidths.value,
        registry.revision.value,
        options.getSelection()
      ],
      saveState,
      { deep: true }
    )
  })

  return { enabled }
}
