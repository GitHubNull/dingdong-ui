/**
 * GDataTable 列宽拖拽：fit（表宽不变，相邻列吸收）/ expand（表宽随增量扩大）。
 * 宽度存 columnKey → px 映射，作用于表头单元格（配合 table-layout: fixed）。
 */
import { computed, onUnmounted, ref, type ComputedRef, type Ref } from 'vue'
import type { DataTableColumnResizeMode } from '../../types'
import type { GColumnInstance } from '../columnRegistry'

/** GDataTable / GTreeTable 共用的最小 props 面 */
export interface ResizeTableProps {
  resizableColumns?: boolean
  columnResizeMode?: DataTableColumnResizeMode
}

export interface UseDataTableResize {
  enabled: ComputedRef<boolean>
  columnWidths: Ref<Record<string, number>>
  /** expand 模式累计宽度增量（px），用于表宽 calc */
  totalDelta: Ref<number>
  tableLayoutClass: ComputedRef<string | null>
  tableWidthStyle: ComputedRef<Record<string, string> | undefined>
  columnWidthStyle: (column: GColumnInstance, columnKey: string) => Record<string, string> | undefined
  onResizeStart: (event: MouseEvent, column: GColumnInstance, columnKey: string) => void
  restoreWidths: (widths: Record<string, number>) => void
}

const MIN_COLUMN_WIDTH = 40

export function useDataTableResize(
  props: ResizeTableProps,
  emit: (event: string, ...args: any[]) => void
): UseDataTableResize {
  const columnWidths = ref<Record<string, number>>({})
  const totalDelta = ref(0)

  const enabled = computed(() => !!props.resizableColumns)
  const expandMode = computed(() => (props.columnResizeMode ?? 'expand') === 'expand')

  const tableLayoutClass = computed(() => (enabled.value ? 'g-datatable__table--resizable' : null))
  const tableWidthStyle = computed(() =>
    enabled.value && expandMode.value && totalDelta.value !== 0
      ? { width: `calc(100% + ${totalDelta.value}px)` }
      : undefined
  )

  function columnWidthStyle(column: GColumnInstance, columnKey: string): Record<string, string> | undefined {
    void column
    const width = columnWidths.value[columnKey]
    return width !== undefined ? { width: `${width}px` } : undefined
  }

  let dragState: { key: string; column: GColumnInstance; startX: number; startWidth: number } | null = null

  function onMouseMove(event: MouseEvent): void {
    if (!dragState) return
    const delta = event.clientX - dragState.startX
    const next = Math.max(MIN_COLUMN_WIDTH, dragState.startWidth + delta)
    const previous = columnWidths.value[dragState.key] ?? dragState.startWidth
    if (next === previous) return
    columnWidths.value = { ...columnWidths.value, [dragState.key]: next }
    totalDelta.value += next - previous
  }

  function onMouseUp(event: MouseEvent): void {
    if (!dragState) return
    const { column, startX } = dragState
    const delta = event.clientX - startX
    dragState = null
    detach()
    emit('column-resize-end', { originalEvent: event, delta, column: column.props })
  }

  function detach(): void {
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  }

  function onResizeStart(event: MouseEvent, column: GColumnInstance, columnKey: string): void {
    if (!enabled.value) return
    const th = (event.target as HTMLElement).closest('th')
    const startWidth = th?.offsetWidth ?? columnWidths.value[columnKey] ?? 0
    dragState = { key: columnKey, column, startX: event.clientX, startWidth }
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    event.preventDefault()
  }

  function restoreWidths(widths: Record<string, number>): void {
    columnWidths.value = { ...widths }
  }

  onUnmounted(detach)

  return {
    enabled,
    columnWidths,
    totalDelta,
    tableLayoutClass,
    tableWidthStyle,
    columnWidthStyle,
    onResizeStart,
    restoreWidths
  }
}
