import { ref, type ComputedRef } from 'vue'
import type { TableColumn } from '../../types'

export type GTableDropPosition = 'before' | 'after'

const DRAG_IGNORE_SELECTOR = '.g-table__resize-handle, input, button, a, [contenteditable="true"]'

export function useGTableColumnDrag(
  columnDraggable: () => boolean,
  safeColumns: ComputedRef<TableColumn[]>,
  emitColumnReorder: (newColumnOrder: string[]) => void
) {
  const dragStartIndex = ref(-1)
  const dragOverIndex = ref(-1)
  const dropPosition = ref<GTableDropPosition | null>(null)

  const getDropSide = (index: number): GTableDropPosition | null =>
    dragOverIndex.value === index ? dropPosition.value : null

  const handleDragStart = (event: DragEvent, index: number, columnKey: string) => {
    if (!columnDraggable()) return
    const target = event.target
    if (target instanceof Element && target.closest(DRAG_IGNORE_SELECTOR)) {
      event.preventDefault()
      return
    }
    dragStartIndex.value = index
    if (event.dataTransfer) {
      event.dataTransfer.setData('text/plain', columnKey)
    }
  }

  const handleDragOver = (event: DragEvent, index: number) => {
    if (dragStartIndex.value < 0) return
    event.preventDefault()
    if (index === dragStartIndex.value) {
      dragOverIndex.value = -1
      dropPosition.value = null
      return
    }
    const el = event.currentTarget as HTMLElement | null
    const rect = el?.getBoundingClientRect()
    if (!rect) return
    // 指针位于表头左/右半区决定插到目标列之前/之后（对齐 PrimeVue）
    dragOverIndex.value = index
    dropPosition.value = event.clientX > rect.left + rect.width / 2 ? 'after' : 'before'
  }

  const handleDragLeave = (event: DragEvent) => {
    if (dragStartIndex.value < 0) return
    const el = event.currentTarget as HTMLElement | null
    const related = event.relatedTarget as Node | null
    if (el && related && el.contains(related)) return
    dragOverIndex.value = -1
    dropPosition.value = null
  }

  const handleDrop = (event: DragEvent, dropIndex: number) => {
    if (dragStartIndex.value < 0 || !columnDraggable()) return
    event.preventDefault()
    const startIndex = dragStartIndex.value
    const position = getDropSide(dropIndex)
    if (position === null) {
      handleDragEnd()
      return
    }
    const targetAfterRemoval = startIndex < dropIndex ? dropIndex - 1 : dropIndex
    const insertIndex = position === 'after' ? targetAfterRemoval + 1 : targetAfterRemoval
    if (insertIndex !== startIndex) {
      const newColumnOrder = safeColumns.value.map(col => col.key)
      const [draggedItem] = newColumnOrder.splice(startIndex, 1)
      newColumnOrder.splice(insertIndex, 0, draggedItem)
      emitColumnReorder([...newColumnOrder])
    }
    handleDragEnd()
  }

  const handleDragEnd = () => {
    dragStartIndex.value = -1
    dragOverIndex.value = -1
    dropPosition.value = null
  }

  return {
    getDropSide,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd
  }
}
