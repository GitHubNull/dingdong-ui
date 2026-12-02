/**
 * GDataTable 列宽拖拽（对齐 PrimeVue v5 语义）：
 * - fit（默认）：拖拽列 +delta，相邻列 -delta，表格总宽不变；
 * - expand：拖拽列 +delta，表格宽度随增量伸缩，相邻列不动。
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

/** 提供列序列以便 fit 模式定位“相邻列” */
export interface ResizeColumnsSource {
  getColumns: () => GColumnInstance[]
  keyOf: (column: GColumnInstance) => string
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

interface DragState {
  key: string
  column: GColumnInstance
  startX: number
  startWidth: number
  nextKey: string | null
  startNextWidth: number
}

export function useDataTableResize(
  props: ResizeTableProps,
  emit: (event: string, ...args: any[]) => void,
  source?: ResizeColumnsSource
): UseDataTableResize {
  const columnWidths = ref<Record<string, number>>({})
  const totalDelta = ref(0)

  const enabled = computed(() => !!props.resizableColumns)
  const expandMode = computed(() => (props.columnResizeMode ?? 'fit') === 'expand')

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

  let dragState: DragState | null = null

  function resolveNextColumn(columnKey: string, th: HTMLElement | null): { key: string | null; width: number } {
    if (!source) return { key: null, width: 0 }
    const columns = source.getColumns()
    const index = columns.findIndex(column => source.keyOf(column) === columnKey)
    const next = index >= 0 ? columns[index + 1] : undefined
    if (!next) return { key: null, width: 0 }
    const key = source.keyOf(next)
    const nextEl = th?.nextElementSibling as HTMLElement | null
    return { key, width: nextEl?.offsetWidth ?? columnWidths.value[key] ?? 0 }
  }

  function onMouseMove(event: MouseEvent): void {
    if (!dragState) return
    const rawDelta = event.clientX - dragState.startX
    if (expandMode.value) {
      const next = Math.max(MIN_COLUMN_WIDTH, dragState.startWidth + rawDelta)
      const previous = columnWidths.value[dragState.key] ?? dragState.startWidth
      if (next === previous) return
      columnWidths.value = { ...columnWidths.value, [dragState.key]: next }
      totalDelta.value += next - previous
      return
    }
    // fit：拖拽列与相邻列此消彼长，总宽不变；长度不足（如隐藏表）时不应用
    const { nextKey, startNextWidth } = dragState
    if (!nextKey || dragState.startWidth < MIN_COLUMN_WIDTH || startNextWidth <= MIN_COLUMN_WIDTH) return
    const maxGrow = startNextWidth - MIN_COLUMN_WIDTH
    const minGrow = MIN_COLUMN_WIDTH - dragState.startWidth
    const delta = Math.min(maxGrow, Math.max(minGrow, rawDelta))
    const dragged = dragState.startWidth + delta
    const nextWidth = startNextWidth - delta
    if (columnWidths.value[dragState.key] === dragged && columnWidths.value[nextKey] === nextWidth) return
    columnWidths.value = { ...columnWidths.value, [dragState.key]: dragged, [nextKey]: nextWidth }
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
    const next = expandMode.value ? { key: null, width: 0 } : resolveNextColumn(columnKey, th)
    dragState = {
      key: columnKey,
      column,
      startX: event.clientX,
      startWidth,
      nextKey: next.key,
      startNextWidth: next.width
    }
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
