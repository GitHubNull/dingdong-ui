/**
 * DataTable 行选择：single / multiple / checkbox 三种模式，
 * selection 支持单值或数组，dataKey 用于稳定标识行。
 */
import { computed, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'
import { deepEquals, selectionKey } from '../listUtils'

export interface UseTableRowSelectionOptions {
  selection: MaybeRefOrGetter<unknown>
  dataKey: MaybeRefOrGetter<string | ((data: any) => any) | undefined>
  selectionMode: MaybeRefOrGetter<'single' | 'multiple' | undefined>
  compareSelectionBy?: MaybeRefOrGetter<'deepEquals' | 'equals' | undefined>
  onUpdate: (value: unknown) => void
  onRowSelect?: (row: unknown) => void
  onRowUnselect?: (row: unknown) => void
}

function isRowInSelection(
  selection: unknown,
  row: unknown,
  dataKey: string | ((data: any) => any) | undefined,
  compareBy: 'deepEquals' | 'equals' = 'deepEquals'
): boolean {
  if (selection == null) return false
  if (dataKey === undefined || dataKey === null) {
    const match = (item: unknown) => (compareBy === 'equals' ? item === row : deepEquals(item, row))
    return Array.isArray(selection) ? selection.some(match) : match(selection)
  }
  const key = selectionKey(row, dataKey)
  if (Array.isArray(selection)) {
    return selection.some(item => selectionKey(item, dataKey) === key)
  }
  return selectionKey(selection, dataKey) === key
}

export function useTableRowSelection(options: UseTableRowSelectionOptions) {
  const inner = ref<unknown>(undefined)
  watch(
    () => toValue(options.selection),
    value => {
      inner.value = value
    },
    { immediate: true }
  )

  const dataKey = computed(() => toValue(options.dataKey))
  const mode = computed(() => toValue(options.selectionMode))
  const compareBy = computed(() => toValue(options.compareSelectionBy) ?? 'deepEquals')

  const isSelected = (row: unknown): boolean => isRowInSelection(inner.value, row, dataKey.value, compareBy.value)

  const toggle = (row: unknown, checked?: boolean): void => {
    const key = selectionKey(row, dataKey.value)
    if (mode.value === 'single') {
      if (isSelected(row)) {
        if (checked === true) return
        inner.value = null
        options.onUpdate(null)
        options.onRowUnselect?.(row)
      } else {
        inner.value = row
        options.onUpdate(row)
        options.onRowSelect?.(row)
      }
      return
    }

    const current = Array.isArray(inner.value) ? [...(inner.value as unknown[])] : []
    const index = current.findIndex(item => selectionKey(item, dataKey.value) === key)
    const shouldSelect = checked ?? index < 0
    if (shouldSelect && index < 0) {
      current.push(row)
      inner.value = current
      options.onUpdate(current)
      options.onRowSelect?.(row)
    } else if (!shouldSelect && index >= 0) {
      current.splice(index, 1)
      inner.value = current
      options.onUpdate(current)
      options.onRowUnselect?.(row)
    }
  }

  const selectAll = (rows: unknown[]): void => {
    inner.value = [...rows]
    options.onUpdate(inner.value)
  }

  const clearAll = (rows?: unknown[]): void => {
    if (mode.value === 'single') {
      inner.value = null
      options.onUpdate(null)
      return
    }
    inner.value = []
    options.onUpdate([])
    rows?.forEach(row => options.onRowUnselect?.(row))
  }

  const allSelected = (rows: unknown[]): boolean => {
    if (!rows.length) return false
    return rows.every(row => isSelected(row))
  }

  return { inner: inner as Ref<unknown>, isSelected, toggle, selectAll, clearAll, allSelected }
}
