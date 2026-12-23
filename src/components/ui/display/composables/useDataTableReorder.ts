/**
 * GDataTable 重排：列头拖拽重排（reorderableColumns）、行手柄拖拽（row-reorder 列）
 * 与 Excel 式选中块拖拽（rowReorderSelection 整行块 / 选中整列块）。
 * 列头拖拽与整行选中拖拽均按指针半区判定 before/after 并显示指示箭头；
 * 行手柄模式沿用旧语义（仅发事件，dropIndex 为目标行索引）。
 */
import { computed, ref, watch, onMounted, type ComputedRef, type Ref } from 'vue'
import type { DataTableProps } from '../../types'
import type { GColumnInstance, GColumnRegistry } from '../columnRegistry'
import type { FlatRow } from '../dataTableRows'
import type { useDataTableColumnSelection } from './useDataTableColumnSelection'
import { cellOf, useDataTableColumnBlockDrag, type ColumnDropPosition } from './useDataTableColumnBlockDrag'

export type RowDragMode = 'handle' | 'selection'

export interface RowReorderIndicator {
  left: number
  top: number
  width: number
}

export interface DataTableReorderOptions {
  bodyColumns: ComputedRef<GColumnInstance[]>
  columnKeyOf: (column: GColumnInstance) => string
  isRowSelected: (row: any) => boolean
  pagedRows: ComputedRef<any[]>
  columnSelection: ReturnType<typeof useDataTableColumnSelection>
}

export interface UseDataTableReorder {
  columnDragUid: Ref<number | null>
  columnDropUid: Ref<number | null>
  columnDropPosition: Ref<ColumnDropPosition | null>
  rowDragIndex: Ref<number | null>
  rowDropIndex: Ref<number | null>
  rowDragMode: ComputedRef<RowDragMode | null>
  rowIndicator: Ref<RowReorderIndicator | null>
  columnDraggable: (column: GColumnInstance) => boolean
  onColumnDragStart: (event: DragEvent, column: GColumnInstance) => void
  onColumnDragOver: (event: DragEvent, column: GColumnInstance) => void
  onColumnDragLeave: (event: DragEvent) => void
  onColumnDrop: (event: DragEvent, column: GColumnInstance) => void
  onColumnDragEnd: () => void
  rowDraggable: (flatRow: FlatRow, frozen?: boolean) => boolean
  rowSelectDraggable: (flatRow: FlatRow, frozen?: boolean) => boolean
  onRowHandleDragStart: (event: DragEvent, flatRow: FlatRow) => void
  onRowDragStart: (event: DragEvent, flatRow: FlatRow, frozen?: boolean) => void
  onRowDragOver: (event: DragEvent, flatRow: FlatRow, frozen?: boolean) => void
  onRowDragLeave: (event: DragEvent) => void
  onRowDrop: (event: DragEvent, flatRow: FlatRow, frozen?: boolean) => void
  onRowDragEnd: () => void
}

// 表头/单元格内的交互控件（复选框、筛选菜单、列宽手柄、输入框等）不触发拖拽
const COLUMN_DRAG_IGNORE_SELECTOR =
  'input, textarea, select, button, a, [contenteditable="true"], .g-datatable__resize-handle, .g-datatable__filter-menu-wrap'
const ROW_DRAG_IGNORE_SELECTOR =
  'input, textarea, select, button, a, [contenteditable="true"], .g-datatable__resize-handle, .g-datatable__filter-menu-wrap'

interface RowBlockState {
  indexes: number[]
  fromIndex: number
}

interface RowBlockTarget {
  dataIndex: number
  position: ColumnDropPosition
}

function isIgnoredDragOrigin(target: EventTarget | null, selector: string): boolean {
  if (!(target instanceof Element)) return false
  return target.closest(selector) !== null
}

export function useDataTableReorder(
  props: DataTableProps,
  registry: GColumnRegistry,
  emit: (event: string, ...args: any[]) => void,
  options: DataTableReorderOptions
): UseDataTableReorder {
  const { bodyColumns, columnKeyOf, isRowSelected, pagedRows, columnSelection } = options
  const columnDragUid = ref<number | null>(null)
  const columnDropUid = ref<number | null>(null)
  const columnDropPosition = ref<ColumnDropPosition | null>(null)
  const rowDragIndex = ref<number | null>(null)
  const rowDropIndex = ref<number | null>(null)
  const rowIndicator = ref<RowReorderIndicator | null>(null)
  const rowBlock = ref<RowBlockState | null>(null)
  const rowBlockTarget = ref<RowBlockTarget | null>(null)

  // ---------- 行拖拽模式：手柄列 vs 选中整行，互斥；先配置先生效 ----------
  const handleColumnPresent = computed(() => bodyColumns.value.some(column => column.props.rowReorder))
  const lockedMode = ref<RowDragMode | null>(null)
  let warnedSelection = false
  let warnedHandle = false
  const warnIgnored = (mode: RowDragMode) => {
    if (mode === 'selection' && !warnedSelection) {
      warnedSelection = true
      // eslint-disable-next-line no-console
      console.warn('[dingdong-ui] GDataTable: rowReorderSelection 已被忽略（与 row-reorder 手柄列互斥，先配置者生效）')
    }
    if (mode === 'handle' && !warnedHandle) {
      warnedHandle = true
      // eslint-disable-next-line no-console
      console.warn('[dingdong-ui] GDataTable: row-reorder 手柄列已被忽略（与 rowReorderSelection 互斥，先配置者生效）')
    }
  }
  function evaluateRowDragMode(hasHandle: boolean, wantSelection: boolean): void {
    if (lockedMode.value === 'handle' && !hasHandle) lockedMode.value = null
    if (lockedMode.value === 'selection' && !wantSelection) lockedMode.value = null
    if (lockedMode.value === null) {
      if (hasHandle) {
        lockedMode.value = 'handle'
        if (wantSelection) warnIgnored('selection')
      } else if (wantSelection) {
        lockedMode.value = 'selection'
      }
    } else if (lockedMode.value === 'handle' && wantSelection) {
      warnIgnored('selection')
    } else if (lockedMode.value === 'selection' && hasHandle) {
      warnIgnored('handle')
    }
    if (!wantSelection) warnedSelection = false
    if (!hasHandle) warnedHandle = false
  }
  watch(
    [handleColumnPresent, () => !!props.rowReorderSelection],
    ([hasHandle, wantSelection]) => evaluateRowDragMode(hasHandle, wantSelection),
    { flush: 'post' }
  )
  onMounted(() => evaluateRowDragMode(handleColumnPresent.value, !!props.rowReorderSelection))
  const rowDragMode = computed<RowDragMode | null>(() => {
    if (lockedMode.value) return lockedMode.value
    if (handleColumnPresent.value) return 'handle'
    if (props.rowReorderSelection) return 'selection'
    return null
  })

  function columnDraggable(column: GColumnInstance): boolean {
    return (
      !!props.reorderableColumns &&
      column.groupUid === undefined &&
      column.props.reorderableColumn !== false &&
      !column.props.selectionMode &&
      !column.props.expander &&
      !column.props.rowReorder &&
      !column.props.rowEditor
    )
  }

  function clearColumnDrop(): void {
    columnDropUid.value = null
    columnDropPosition.value = null
  }

  const columnBlockDrag = useDataTableColumnBlockDrag({
    props,
    registry,
    emit,
    bodyColumns,
    columnKeyOf,
    columnSelection,
    dropState: { columnDropUid, columnDropPosition, clearColumnDrop }
  })

  // ---------- 列头拖拽（reorderableColumns） ----------
  function onColumnDragStart(event: DragEvent, column: GColumnInstance): void {
    if (!columnDraggable(column) || isIgnoredDragOrigin(event.target, COLUMN_DRAG_IGNORE_SELECTOR)) {
      event.preventDefault()
      return
    }
    columnDragUid.value = column.uid
    event.dataTransfer?.setData('text/plain', String(column.uid))
  }

  function onColumnDragOver(event: DragEvent, column: GColumnInstance): void {
    if (columnDragUid.value === null) return
    if (column.props.frozen) {
      clearColumnDrop()
      return
    }
    event.preventDefault()
    if (columnDragUid.value === column.uid) {
      clearColumnDrop()
      return
    }
    const th = event.currentTarget as HTMLElement | null
    const rect = th?.getBoundingClientRect()
    if (!rect) return
    const position: ColumnDropPosition = event.clientX > rect.left + rect.width / 2 ? 'after' : 'before'
    columnDropUid.value = column.uid
    columnDropPosition.value = position
  }

  function onColumnDragLeave(event: DragEvent): void {
    if (columnDragUid.value === null) return
    const th = event.currentTarget as HTMLElement | null
    const related = event.relatedTarget as Node | null
    if (th && related && th.contains(related)) return
    clearColumnDrop()
  }

  function onColumnDrop(event: DragEvent, column: GColumnInstance): void {
    event.preventDefault()
    const fromUid = columnDragUid.value
    const position = columnDropPosition.value
    if (
      fromUid === null ||
      position === null ||
      fromUid === column.uid ||
      columnDropUid.value !== column.uid
    ) {
      onColumnDragEnd()
      return
    }
    const list = registry.instances.value
    const dragIndex = list.findIndex(instance => instance.uid === fromUid)
    const dropIndex = list.findIndex(instance => instance.uid === column.uid)
    if (dragIndex < 0 || dropIndex < 0) {
      onColumnDragEnd()
      return
    }
    const targetAfterRemoval = dragIndex < dropIndex ? dropIndex - 1 : dropIndex
    const insertIndex = position === 'after' ? targetAfterRemoval + 1 : targetAfterRemoval
    const dragged = list[dragIndex]
    if (insertIndex === dragIndex) {
      onColumnDragEnd()
      return
    }
    registry.reorder(fromUid, column.uid, position)
    onColumnDragEnd()
    emit('column-reorder', { originalEvent: event, dragIndex, dropIndex: insertIndex, column: dragged?.props })
  }

  function onColumnDragEnd(): void {
    columnDragUid.value = null
    clearColumnDrop()
  }

  // ---------- 行拖拽（手柄模式 + 选中整行模式 + 选中整列块） ----------
  function rowSelectDraggable(flatRow: FlatRow, frozen = false): boolean {
    return (
      !frozen &&
      flatRow.type === 'data' &&
      rowDragMode.value === 'selection' &&
      isRowSelected(flatRow.row)
    )
  }

  function rowDraggable(flatRow: FlatRow, frozen = false): boolean {
    if (frozen || flatRow.type !== 'data') return false
    if (columnSelection.dragArmed.value) return true
    return rowSelectDraggable(flatRow, frozen)
  }

  function selectedRowIndexes(): number[] {
    const indexes: number[] = []
    pagedRows.value.forEach((row, index) => {
      if (isRowSelected(row)) indexes.push(index)
    })
    return indexes
  }

  function clearRowBlock(): void {
    rowBlock.value = null
    rowBlockTarget.value = null
    rowIndicator.value = null
  }

  /** 行首手柄起拖（handle 模式，旧语义） */
  function onRowHandleDragStart(event: DragEvent, flatRow: FlatRow): void {
    if (rowDragMode.value !== 'handle' || isIgnoredDragOrigin(event.target, ROW_DRAG_IGNORE_SELECTOR)) {
      event.preventDefault()
      return
    }
    rowDragIndex.value = flatRow.dataIndex
    event.dataTransfer?.setData('text/plain', String(flatRow.dataIndex))
  }

  /** 行/单元格起拖：选中列块优先，其次选中整行块；否则不启动 */
  function onRowDragStart(event: DragEvent, flatRow: FlatRow, frozen = false): void {
    if (frozen || flatRow.type !== 'data' || isIgnoredDragOrigin(event.target, ROW_DRAG_IGNORE_SELECTOR)) {
      event.preventDefault()
      return
    }
    if (columnSelection.dragArmed.value) {
      const td = cellOf(event.target)
      if (columnBlockDrag.startFromCell(event, td?.dataset.gColKey)) return
    }
    if (rowDragMode.value === 'selection' && isRowSelected(flatRow.row)) {
      const indexes = selectedRowIndexes()
      if (indexes.includes(flatRow.dataIndex)) {
        rowBlock.value = { indexes, fromIndex: flatRow.dataIndex }
        event.dataTransfer?.setData('text/plain', String(flatRow.dataIndex))
        return
      }
    }
    event.preventDefault()
  }

  function onRowDragOver(event: DragEvent, flatRow: FlatRow, frozen = false): void {
    // 1. 选中整列块拖拽：按目标单元格所属列的左/右半区判定
    if (columnBlockDrag.isActive()) {
      columnBlockDrag.onDragOver(event)
      return
    }
    // 2. 选中整行块拖拽：按目标行上/下半区判定
    if (rowBlock.value) {
      if (frozen || flatRow.type !== 'data') {
        rowBlockTarget.value = null
        rowIndicator.value = null
        return
      }
      event.preventDefault()
      if (rowBlock.value.indexes.includes(flatRow.dataIndex)) {
        rowBlockTarget.value = null
        rowIndicator.value = null
        return
      }
      const tr = event.currentTarget as HTMLElement | null
      const rect = tr?.getBoundingClientRect()
      if (!tr || !rect) return
      const position: ColumnDropPosition = event.clientY > rect.top + rect.height / 2 ? 'after' : 'before'
      rowBlockTarget.value = { dataIndex: flatRow.dataIndex, position }
      const root = tr.closest('.g-datatable') as HTMLElement | null
      const rootRect = root ? root.getBoundingClientRect() : null
      rowIndicator.value = {
        left: rect.left - (rootRect?.left ?? 0),
        top: (position === 'after' ? rect.bottom : rect.top) - (rootRect?.top ?? 0),
        width: rect.width
      }
      return
    }
    // 3. 行首手柄拖拽（旧语义）
    if (rowDragIndex.value !== null) {
      event.preventDefault()
      rowDropIndex.value = flatRow.dataIndex
    }
  }

  function onRowDragLeave(event: DragEvent): void {
    const el = event.currentTarget as HTMLElement | null
    const related = event.relatedTarget as Node | null
    if (el && related && el.contains(related)) return
    if (columnBlockDrag.isActive()) {
      columnBlockDrag.onDragLeave()
      return
    }
    if (rowBlock.value) {
      rowBlockTarget.value = null
      rowIndicator.value = null
      return
    }
    if (rowDragIndex.value !== null) rowDropIndex.value = null
  }

  function dropRowBlock(event: DragEvent, flatRow: FlatRow, frozen: boolean): void {
    event.preventDefault()
    const block = rowBlock.value
    const target = rowBlockTarget.value
    if (
      !block ||
      !target ||
      frozen ||
      flatRow.type !== 'data' ||
      target.dataIndex !== flatRow.dataIndex ||
      block.indexes.includes(target.dataIndex)
    ) {
      clearRowBlock()
      return
    }
    const remainingIndexes = pagedRows.value
      .map((_, index) => index)
      .filter(index => !block.indexes.includes(index))
    const targetAfterRemoval = remainingIndexes.indexOf(target.dataIndex)
    if (targetAfterRemoval < 0) {
      clearRowBlock()
      return
    }
    const insertIndex = targetAfterRemoval + (target.position === 'after' ? 1 : 0)
    const nextIndexes = [
      ...remainingIndexes.slice(0, insertIndex),
      ...block.indexes,
      ...remainingIndexes.slice(insertIndex)
    ]
    const noop = nextIndexes.every((value, index) => value === index)
    const dragIndex = block.fromIndex
    const dropIndex = insertIndex + block.indexes.indexOf(dragIndex)
    const rowIndexes = [...block.indexes]
    clearRowBlock()
    if (noop) return
    emit('row-reorder', { originalEvent: event, dragIndex, dropIndex, mode: 'selection', rowIndexes, insertIndex })
  }

  function onRowDrop(event: DragEvent, flatRow: FlatRow, frozen = false): void {
    if (columnBlockDrag.isActive()) {
      columnBlockDrag.onDrop(event)
      return
    }
    if (rowBlock.value) {
      dropRowBlock(event, flatRow, frozen)
      return
    }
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
    rowBlock.value = null
    rowBlockTarget.value = null
    rowIndicator.value = null
    columnBlockDrag.onDragEnd()
  }

  return {
    columnDragUid,
    columnDropUid,
    columnDropPosition,
    rowDragIndex,
    rowDropIndex,
    rowDragMode,
    rowIndicator,
    columnDraggable,
    onColumnDragStart,
    onColumnDragOver,
    onColumnDragLeave,
    onColumnDrop,
    onColumnDragEnd,
    rowDraggable,
    rowSelectDraggable,
    onRowHandleDragStart,
    onRowDragStart,
    onRowDragOver,
    onRowDragLeave,
    onRowDrop,
    onRowDragEnd
  }
}
