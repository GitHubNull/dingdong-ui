/**
 * GDataTable 行键盘导航：roving tabindex + 选择切换 + Shift 区间选择。
 */
import { computed, type ComputedRef, type Ref } from 'vue'
import type { DataTableProps, DataTableFilterMeta } from '../../types'
import type { FlatRow } from '../dataTableRows'
import { rangeIndices } from './keyboardNavigation'
import { useRovingRowKeyboard } from './useRovingRowKeyboard'
import type { useDataTableSelection } from './useDataTableSelection'

export interface UseDataTableKeyboardOptions {
  props: DataTableProps
  flatRows: ComputedRef<FlatRow[]>
  pagedRows: ComputedRef<any[]>
  first: Ref<number>
  rows: Ref<number>
  filters: Ref<DataTableFilterMeta>
  selectionApi: ReturnType<typeof useDataTableSelection>
  /** Shift 区间选择：整体替换选择并只发一次 update:selection/selection-change */
  emitSelection: (value: any) => void
}

export function useDataTableKeyboard(options: UseDataTableKeyboardOptions) {
  const { props } = options

  const dataRows = computed(() => options.flatRows.value.filter(row => row.type === 'data'))
  const indexByRow = computed(() => {
    const map = new Map<FlatRow, number>()
    dataRows.value.forEach((row, index) => map.set(row, index))
    return map
  })

  const keyboardEnabled = computed(
    () => props.keyboardNavigation !== false && !props.virtualScrollerOptions
  )

  const roving = useRovingRowKeyboard({
    count: () => dataRows.value.length,
    disabled: () => !keyboardEnabled.value,
    pageSize: () => (props.rows && props.rows > 0 ? props.rows : 10),
    resetKey: () => [options.first.value, options.rows.value, options.filters.value, options.pagedRows.value],
    onToggle: (index, event) => {
      if (!props.selectionMode) return
      const row = dataRows.value[index]
      if (row) options.selectionApi.onRowToggle(event, row.row, row.dataIndex)
    },
    onRange: (from, to) => {
      if (props.selectionMode !== 'multiple') return
      const rows = rangeIndices(from, to)
        .map(index => dataRows.value[index]?.row)
        .filter(row => row !== undefined)
      options.emitSelection(rows)
    }
  })

  function focusIndexFor(flatRow: FlatRow): number | null {
    const index = indexByRow.value.get(flatRow)
    return index === undefined ? null : index
  }

  return {
    ...roving,
    keyboardEnabled,
    dataRows,
    focusIndexFor
  }
}

export type UseDataTableKeyboard = ReturnType<typeof useDataTableKeyboard>
