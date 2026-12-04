import { computed, ref, watch, type ComputedRef } from 'vue'
import type { GTableRow } from './useGTableRows'

interface GTableSelectionProps {
  selectedRowKeys?: string[]
  paginationMode?: 'local' | 'remote'
  loading?: boolean
}

export function useGTableSelection(
  props: GTableSelectionProps,
  sourceRows: ComputedRef<GTableRow[]>,
  pageRows: ComputedRef<GTableRow[]>,
  emitSelectionChange: (keys: string[], rows: any[]) => void,
  emitSelectAll: (checked: boolean) => void
) {
  const selectedRowKeys = ref<string[]>([...new Set(props.selectedRowKeys ?? [])])
  watch(() => props.selectedRowKeys, keys => {
    selectedRowKeys.value = [...new Set(keys ?? [])]
  }, { deep: true })

  const pageKeys = computed(() => [...new Set(pageRows.value.map(row => row.key))])
  const selectedSet = computed(() => new Set(selectedRowKeys.value))
  const pageSelectedCount = computed(() => pageKeys.value.filter(key => selectedSet.value.has(key)).length)
  const allSelected = computed(() => pageKeys.value.length > 0 && pageSelectedCount.value === pageKeys.value.length)
  const indeterminate = computed(() => pageSelectedCount.value > 0 && !allSelected.value)

  const notify = () => emitSelectionChange(
    [...selectedRowKeys.value],
    sourceRows.value.filter(row => selectedSet.value.has(row.key)).map(row => row.record)
  )

  // Explicit keys survive reorder/replacement; index fallbacks cannot follow another record.
  watch(sourceRows, (rows, previous) => {
    if (props.paginationMode === 'remote') return
    const oldByKey = new Map(previous.map(row => [row.key, row]))
    const validKeys = new Set(rows.filter(row => {
      const old = oldByKey.get(row.key)
      return !old?.fallback || (row.fallback && row.record === old.record)
    }).map(row => row.key))
    const next = selectedRowKeys.value.filter(key => validKeys.has(key))
    if (next.length !== selectedRowKeys.value.length) {
      selectedRowKeys.value = next
      notify()
    }
  })

  const handleRowSelection = (row: GTableRow, event: Event) => {
    if (props.loading) return
    const checked = (event.target as HTMLInputElement).checked
    const next = new Set(selectedRowKeys.value)
    if (checked) next.add(row.key)
    else next.delete(row.key)
    selectedRowKeys.value = [...next]
    notify()
  }

  const handleSelectAll = (event: Event) => {
    if (props.loading) return
    const checked = (event.target as HTMLInputElement).checked
    const next = new Set(selectedRowKeys.value)
    pageKeys.value.forEach(key => checked ? next.add(key) : next.delete(key))
    selectedRowKeys.value = [...next]
    emitSelectAll(checked)
    notify()
  }

  return { selectedRowKeys, allSelected, indeterminate, handleRowSelection, handleSelectAll }
}
