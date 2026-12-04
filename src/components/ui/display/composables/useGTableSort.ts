import { computed, ref, type ComputedRef } from 'vue'
import type { TableColumn } from '../../types'
import type { GTableRow } from './useGTableRows'

export function useGTableSort(
  safeData: ComputedRef<GTableRow[]>,
  safeColumns: ComputedRef<TableColumn[]>,
  getColumnValue: (record: any, column: TableColumn) => any,
  emitSortChange: (sortKey: string, sortOrder: 'asc' | 'desc' | null) => void,
  remote: () => boolean,
  loading: () => boolean
) {
  // 排序状态
  const sortKey = ref<string>('')
  const sortOrder = ref<'asc' | 'desc' | null>(null)

  // 排序后的数据
  const sortedData = computed(() => {
    if (!safeData.value.length) {
      return safeData.value
    }

    if (remote() || !sortKey.value || !sortOrder.value) {
      return safeData.value
    }

    const data = [...safeData.value]
    const column = safeColumns.value.find(col => col.key === sortKey.value)
    const key = column?.dataIndex || column?.key || sortKey.value

    return data.sort((a, b) => {
      const aVal = getColumnValue(a.record, { key, dataIndex: key } as TableColumn)
      const bVal = getColumnValue(b.record, { key, dataIndex: key } as TableColumn)

      let result = 0
      if (aVal < bVal) result = -1
      else if (aVal > bVal) result = 1

      return sortOrder.value === 'desc' ? -result : result
    })
  })

  const handleSort = (columnKey: string) => {
    if (sortKey.value === columnKey) {
      // Cycle through: asc -> desc -> null
      if (sortOrder.value === 'asc') {
        sortOrder.value = 'desc'
      } else if (sortOrder.value === 'desc') {
        sortOrder.value = null
        sortKey.value = ''
      } else {
        sortOrder.value = 'asc'
      }
    } else {
      sortKey.value = columnKey
      sortOrder.value = 'asc'
    }

    emitSortChange(sortKey.value, sortOrder.value)
  }

  const handleHeaderClick = (column: TableColumn) => {
    if (column.sortable && !loading()) {
      handleSort(column.key)
    }
  }

  return {
    sortKey,
    sortOrder,
    sortedData,
    handleHeaderClick
  }
}
