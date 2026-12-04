/**
 * GDataTable 编辑：单元格编辑（editMode=cell）与整行编辑（editMode=row）。
 * 单元格编辑：编辑器插槽直接 v-model 到 data[field]，complete 时读取现值发事件（PrimeVue 同款）。
 * 行编辑：开始时做浅拷贝工作副本，save 携带 newData。
 */
import { reactive, ref, watch, type Ref } from 'vue'
import type { DataTableEditingRows, DataTableProps } from '../../types'
import { getItemKey, resolveFieldValue } from '../listUtils'

export interface EditingCell {
  data: any
  field: string
  index: number
}

export interface UseDataTableEditing {
  editingCells: Ref<EditingCell[]>
  isCellEditing: (data: any, field: string | ((data: any) => any) | undefined, index: number) => boolean
  startCellEdit: (data: any, field: string | undefined, index: number) => void
  completeCellEdit: (data: any, field: string | undefined, index: number) => void
  cancelCellEdit: (data: any, field: string | undefined, index: number) => void
  isRowEditing: (row: any, index: number) => boolean
  rowEditCopy: (row: any, index: number) => any
  startRowEdit: (row: any, index: number) => void
  saveRowEdit: (row: any, index: number) => void
  cancelRowEdit: (row: any, index: number) => void
}

export function useDataTableEditing(
  props: DataTableProps,
  emit: (event: string, ...args: any[]) => void
): UseDataTableEditing {
  const editingCells = ref<EditingCell[]>([])
  const cellPreviousValues = new Map<string, any>()
  const editingRowKeys = ref<string[]>([])
  const rowEditCopies = reactive(new Map<string, any>())

  function rowKey(row: any, index: number): string {
    return String(getItemKey(row, index, props.dataKey))
  }

  watch(
    () => props.editingRows,
    value => {
      if (Array.isArray(value)) {
        // update:editingRows 的历史输出为键数组，同时继续接收公开的行对象数组。
        editingRowKeys.value = value.map((row, i) => typeof row === 'string' ? row : rowKey(row, i))
      } else {
        editingRowKeys.value = Object.keys(value ?? {}).filter(key => value?.[key])
      }
      for (const key of rowEditCopies.keys()) {
        if (!editingRowKeys.value.includes(key)) rowEditCopies.delete(key)
      }
      for (const [index, row] of (props.value ?? []).entries()) {
        const key = rowKey(row, index)
        if (editingRowKeys.value.includes(key) && !rowEditCopies.has(key)) rowEditCopies.set(key, { ...row })
      }
    },
    { immediate: true, deep: true }
  )

  function cellKey(data: any, field: string, index: number): string {
    return `${rowKey(data, index)}::${field}`
  }

  function isCellEditing(data: any, field: string | ((data: any) => any) | undefined, index: number): boolean {
    if (typeof field !== 'string') return false
    const key = cellKey(data, field, index)
    return editingCells.value.some(cell => cellKey(cell.data, cell.field, cell.index) === key)
  }

  function startCellEdit(data: any, field: string | undefined, index: number): void {
    if (!field || isCellEditing(data, field, index)) return
    cellPreviousValues.set(cellKey(data, field, index), resolveFieldValue(data, field))
    editingCells.value = [...editingCells.value, { data, field, index }]
    emit('cell-edit-init', { data, field, index })
  }

  function removeCell(data: any, field: string, index: number): void {
    const key = cellKey(data, field, index)
    editingCells.value = editingCells.value.filter(cell => cellKey(cell.data, cell.field, cell.index) !== key)
  }

  function completeCellEdit(data: any, field: string | undefined, index: number): void {
    if (!field || !isCellEditing(data, field, index)) return
    const key = cellKey(data, field, index)
    const previousValue = cellPreviousValues.get(key)
    cellPreviousValues.delete(key)
    removeCell(data, field, index)
    emit('cell-edit-complete', { data, field, index, newValue: resolveFieldValue(data, field), previousValue })
  }

  function cancelCellEdit(data: any, field: string | undefined, index: number): void {
    if (!field || !isCellEditing(data, field, index)) return
    cellPreviousValues.delete(cellKey(data, field, index))
    removeCell(data, field, index)
    emit('cell-edit-cancel', { data, field, index })
  }

  function isRowEditing(row: any, index: number): boolean {
    return editingRowKeys.value.includes(rowKey(row, index))
  }

  function rowEditCopy(row: any, index: number): any {
    return rowEditCopies.get(rowKey(row, index)) ?? row
  }

  function syncEditingRowsEmit(): void {
    emit('update:editingRows', [...editingRowKeys.value])
  }

  function startRowEdit(row: any, index: number): void {
    const key = rowKey(row, index)
    if (editingRowKeys.value.includes(key)) return
    editingRowKeys.value = [...editingRowKeys.value, key]
    rowEditCopies.set(key, { ...row })
    syncEditingRowsEmit()
    emit('row-edit-init', { data: row, index })
  }

  function saveRowEdit(row: any, index: number): void {
    const key = rowKey(row, index)
    if (!editingRowKeys.value.includes(key)) return
    const newData = rowEditCopies.get(key) ?? { ...row }
    editingRowKeys.value = editingRowKeys.value.filter(item => item !== key)
    rowEditCopies.delete(key)
    syncEditingRowsEmit()
    emit('row-edit-save', { data: row, newData, index })
  }

  function cancelRowEdit(row: any, index: number): void {
    const key = rowKey(row, index)
    if (!editingRowKeys.value.includes(key)) return
    editingRowKeys.value = editingRowKeys.value.filter(item => item !== key)
    rowEditCopies.delete(key)
    syncEditingRowsEmit()
    emit('row-edit-cancel', { data: row, index })
  }

  return {
    editingCells,
    isCellEditing,
    startCellEdit,
    completeCellEdit,
    cancelCellEdit,
    isRowEditing,
    rowEditCopy,
    startRowEdit,
    saveRowEdit,
    cancelRowEdit
  }
}

export type { DataTableEditingRows }
