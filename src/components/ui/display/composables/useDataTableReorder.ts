/**
 * GDataTable 重排：列拖拽重排（reorderableColumns）与行拖拽重排（rowReorder 手柄列）。
 * 列重排直接改注册表顺序；行重排只发事件（PrimeVue 同款，由消费方调整数据）。
 */
import { ref, type Ref } from 'vue'
import type { DataTableProps } from '../../types'
import type { GColumnInstance, GColumnRegistry } from '../columnRegistry'
import type { FlatRow } from '../dataTableRows'

export interface UseDataTableReorder {
  columnDragUid: Ref<number | null>
  columnDropUid: Ref<number | null>
  rowDragIndex: Ref<number | null>
  rowDropIndex: Ref<number | null>
  columnDraggable: (column: GColumnInstance) => boolean
  onColumnDragStart: (event: DragEvent, column: GColumnInstance) => void
  onColumnDragOver: (event: DragEvent, column: GColumnInstance) => void
  onColumnDrop: (event: DragEvent, column: GColumnInstance) => void
  onColumnDragEnd: () => void
  onRowDragStart: (event: DragEvent, flatRow: FlatRow) => void
  onRowDragOver: (event: DragEvent, flatRow: FlatRow) => void
  onRowDrop: (event: DragEvent, flatRow: FlatRow) => void
  onRowDragEnd: () => void
}

export function useDataTableReorder(
  props: DataTableProps,
  registry: GColumnRegistry,
  emit: (event: string, ...args: any[]) => void
): UseDataTableReorder {
  const columnDragUid = ref<number | null>(null)
  const columnDropUid = ref<number | null>(null)
  const rowDragIndex = ref<number | null>(null)
  const rowDropIndex = ref<number | null>(null)

  function columnDraggable(column: GColumnInstance): boolean {
    return (
      !!props.reorderableColumns &&
      column.props.reorderableColumn !== false &&
      !column.props.selectionMode &&
      !column.props.expander &&
      !column.props.rowReorder &&
      !column.props.rowEditor
    )
  }

  function onColumnDragStart(event: DragEvent, column: GColumnInstance): void {
    if (!columnDraggable(column)) return
    columnDragUid.value = column.uid
    event.dataTransfer?.setData('text/plain', String(column.uid))
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  }

  function onColumnDragOver(event: DragEvent, column: GColumnInstance): void {
    if (columnDragUid.value === null || columnDragUid.value === column.uid) return
    event.preventDefault()
    columnDropUid.value = column.uid
  }

  function onColumnDrop(event: DragEvent, column: GColumnInstance): void {
    event.preventDefault()
    const fromUid = columnDragUid.value
    if (fromUid === null || fromUid === column.uid) return
    const list = registry.instances.value
    const dragIndex = list.findIndex(instance => instance.uid === fromUid)
    const dropIndex = list.findIndex(instance => instance.uid === column.uid)
    registry.reorder(fromUid, column.uid)
    const dragged = list.find(instance => instance.uid === fromUid)
    onColumnDragEnd()
    emit('column-reorder', { originalEvent: event, dragIndex, dropIndex, column: dragged?.props })
  }

  function onColumnDragEnd(): void {
    columnDragUid.value = null
    columnDropUid.value = null
  }

  function onRowDragStart(event: DragEvent, flatRow: FlatRow): void {
    rowDragIndex.value = flatRow.dataIndex
    event.dataTransfer?.setData('text/plain', String(flatRow.dataIndex))
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  }

  function onRowDragOver(event: DragEvent, flatRow: FlatRow): void {
    if (rowDragIndex.value === null) return
    event.preventDefault()
    rowDropIndex.value = flatRow.dataIndex
  }

  function onRowDrop(event: DragEvent, flatRow: FlatRow): void {
    event.preventDefault()
    const dragIndex = rowDragIndex.value
    if (dragIndex === null || dragIndex === flatRow.dataIndex) {
      onRowDragEnd()
      return
    }
    const dropIndex = flatRow.dataIndex
    onRowDragEnd()
    emit('row-reorder', { originalEvent: event, dragIndex, dropIndex })
  }

  function onRowDragEnd(): void {
    rowDragIndex.value = null
    rowDropIndex.value = null
  }

  return {
    columnDragUid,
    columnDropUid,
    rowDragIndex,
    rowDropIndex,
    columnDraggable,
    onColumnDragStart,
    onColumnDragOver,
    onColumnDrop,
    onColumnDragEnd,
    onRowDragStart,
    onRowDragOver,
    onRowDrop,
    onRowDragEnd
  }
}
