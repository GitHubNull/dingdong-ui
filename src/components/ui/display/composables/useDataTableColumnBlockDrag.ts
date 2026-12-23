/**
 * GDataTable 选中整列块拖拽：在选中列的任意表体单元格按住拖动，整块重排可见列顺序。
 * 落点按目标单元格左/右半区 before/after，复用列头指示箭头（columnDropUid/columnDropPosition）。
 */
import { ref, type ComputedRef, type Ref } from 'vue'
import type { DataTableProps } from '../../types'
import type { GColumnInstance, GColumnRegistry } from '../columnRegistry'
import { isSelectableColumn, type UseDataTableColumnSelection } from './useDataTableColumnSelection'

export type ColumnDropPosition = 'before' | 'after'

export interface ColumnBlockDropState {
  columnDropUid: Ref<number | null>
  columnDropPosition: Ref<ColumnDropPosition | null>
  clearColumnDrop: () => void
}

export interface UseDataTableColumnBlockDragOptions {
  props: DataTableProps
  registry: GColumnRegistry
  emit: (event: string, ...args: any[]) => void
  bodyColumns: ComputedRef<GColumnInstance[]>
  columnKeyOf: (column: GColumnInstance) => string
  columnSelection: UseDataTableColumnSelection
  dropState: ColumnBlockDropState
}

interface ColumnBlockState {
  uids: number[]
  keys: string[]
  fromUid: number
}

export function cellOf(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  return target.closest('td[data-g-col-key]') as HTMLElement | null
}

export function useDataTableColumnBlockDrag(options: UseDataTableColumnBlockDragOptions) {
  const { props, registry, emit, bodyColumns, columnKeyOf, columnSelection, dropState } = options
  const { columnDropUid, columnDropPosition, clearColumnDrop } = dropState
  const block = ref<ColumnBlockState | null>(null)

  const isActive = (): boolean => block.value !== null

  /** 起拖：td 所属列处于选中态则启动整块列拖拽 */
  function startFromCell(event: DragEvent, key: string | undefined): boolean {
    void props
    if (!key || !columnSelection.dragArmed.value) return false
    const column = bodyColumns.value.find(item => columnKeyOf(item) === key)
    if (!column || !isSelectableColumn(column) || !columnSelection.selectedKeys.value.includes(key)) return false
    const blockColumns = bodyColumns.value.filter(item => columnSelection.isColumnSelected(item))
    if (!blockColumns.length) return false
    block.value = {
      uids: blockColumns.map(item => item.uid),
      keys: blockColumns.map(item => columnKeyOf(item)),
      fromUid: column.uid
    }
    event.dataTransfer?.setData('text/plain', key)
    return true
  }

  function onDragOver(event: DragEvent): void {
    if (!block.value) return
    const td = cellOf(event.target)
    const key = td?.dataset.gColKey
    const targetColumn = key ? bodyColumns.value.find(item => columnKeyOf(item) === key) : undefined
    if (!td || !key || !targetColumn || !isSelectableColumn(targetColumn)) {
      clearColumnDrop()
      return
    }
    event.preventDefault()
    if (block.value.keys.includes(key)) {
      clearColumnDrop()
      return
    }
    const rect = td.getBoundingClientRect()
    const position: ColumnDropPosition = event.clientX > rect.left + rect.width / 2 ? 'after' : 'before'
    columnDropUid.value = targetColumn.uid
    columnDropPosition.value = position
  }

  function onDragLeave(): void {
    if (block.value) clearColumnDrop()
  }

  function onDrop(event: DragEvent): void {
    if (!block.value) return
    event.preventDefault()
    const current = block.value
    const td = cellOf(event.target)
    const key = td?.dataset.gColKey
    const visible = bodyColumns.value
    const targetIndex = key ? visible.findIndex(column => columnKeyOf(column) === key) : -1
    const position = columnDropPosition.value
    if (
      !key ||
      targetIndex < 0 ||
      current.keys.includes(key) ||
      position === null ||
      columnDropUid.value !== visible[targetIndex].uid
    ) {
      block.value = null
      clearColumnDrop()
      return
    }
    const targetColumn = visible[targetIndex]
    const selectedSet = new Set(current.keys)
    const selectedInstances = visible.filter(column => selectedSet.has(columnKeyOf(column)))
    const columnIndexes = visible
      .map((column, index) => (selectedSet.has(columnKeyOf(column)) ? index : -1))
      .filter(index => index >= 0)
    const remaining = visible.filter(column => !selectedSet.has(columnKeyOf(column)))
    const targetAfterRemoval = remaining.findIndex(column => column.uid === targetColumn.uid)
    if (targetAfterRemoval < 0) {
      block.value = null
      clearColumnDrop()
      return
    }
    const insertIndex = targetAfterRemoval + (position === 'after' ? 1 : 0)
    const nextUids = [
      ...remaining.slice(0, insertIndex).map(column => column.uid),
      ...selectedInstances.map(column => column.uid),
      ...remaining.slice(insertIndex).map(column => column.uid)
    ]
    const noop = nextUids.every((uid, index) => uid === visible[index].uid)
    const fromColumn = visible.find(column => column.uid === current.fromUid)
    const fromOffset = selectedInstances.findIndex(column => column.uid === current.fromUid)
    const dragIndex = fromColumn ? visible.indexOf(fromColumn) : -1
    const dropIndex = insertIndex + Math.max(0, fromOffset)
    const selectedUids = selectedInstances.map(column => column.uid)
    block.value = null
    clearColumnDrop()
    if (noop || !fromColumn) return
    registry.reorderMany(selectedUids, targetColumn.uid, position)
    emit('column-reorder', {
      originalEvent: event,
      dragIndex,
      dropIndex,
      column: fromColumn.props,
      mode: 'selection',
      columnIndexes,
      insertIndex
    })
  }

  function onDragEnd(): void {
    block.value = null
    clearColumnDrop()
  }

  return { isActive, startFromCell, onDragOver, onDragLeave, onDrop, onDragEnd }
}
