import { onBeforeUnmount, type ComputedRef, type Ref } from 'vue'
import type { TableColumn } from '../../types'

export function useGTableResize(
  safeColumns: ComputedRef<TableColumn[]>,
  currentColumnWidths: Ref<Record<string, number>>,
  emitColumnResize: (columnKey: string, width: number) => void,
  enabled: () => boolean = () => true
) {
  let columnKey = ''
  let header: HTMLElement | null = null
  let startX = 0
  let startWidth = 0
  let previousCursor = ''
  let previousUserSelect = ''

  const endResize = () => {
    if (!columnKey) return
    document.removeEventListener('mousemove', handleResize)
    document.removeEventListener('mouseup', endResize)
    document.body.style.cursor = previousCursor
    document.body.style.userSelect = previousUserSelect
    header?.classList.remove('resizing')
    header = null
    columnKey = ''
  }

  const handleResize = (event: MouseEvent) => {
    if (!enabled()) { endResize(); return }
    if (!columnKey) return
    const width = Math.max(60, startWidth + event.clientX - startX)
    currentColumnWidths.value = { ...currentColumnWidths.value, [columnKey]: width }
    emitColumnResize(columnKey, width)
  }

  const startResize = (event: MouseEvent, key: string) => {
    if (!enabled() || !key) return
    endResize()
    event.preventDefault()
    event.stopPropagation()
    header = (event.currentTarget as HTMLElement | null)?.closest('th') ?? null
    const column = safeColumns.value.find(col => col.key === key)
    columnKey = key
    startX = event.clientX
    startWidth = header?.getBoundingClientRect().width || currentColumnWidths.value[key] || parseFloat(column?.width ?? '100')
    previousCursor = document.body.style.cursor
    previousUserSelect = document.body.style.userSelect
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    header?.classList.add('resizing')
    document.addEventListener('mousemove', handleResize)
    document.addEventListener('mouseup', endResize)
  }

  onBeforeUnmount(endResize)
  return { startResize }
}
