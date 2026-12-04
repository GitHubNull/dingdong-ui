import { computed, ref, watch, type CSSProperties } from 'vue'
import type { TableColumn } from '../../types'

interface GTableColumnsProps {
  columns: TableColumn[]
  bordered?: boolean
  showBorder?: boolean
  size?: 'small' | 'medium' | 'large'
  columnWidths?: Record<string, number>
  showRowNumber?: boolean
}

const alignClasses = { left: 'text-left', center: 'text-center', right: 'text-right' }

export function useGTableColumns(props: GTableColumnsProps) {
  const currentColumnWidths = ref<Record<string, number>>({})
  watch(() => props.columnWidths, widths => {
    currentColumnWidths.value = { ...widths }
  }, { immediate: true, deep: true })

  const safeColumns = computed<TableColumn[]>(() => {
    if (!Array.isArray(props.columns)) return []
    return props.columns.filter(col => col && typeof col === 'object' && col.key).map(col => {
      const width = currentColumnWidths.value[col.key]
      return { ...col, width: Number.isFinite(width) && width >= 0 ? `${width}px` : (col.width ?? '100px') }
    })
  })

  const tableClasses = computed(() => [
    'g-table', 'w-full', `g-table--${props.size ?? 'medium'}`,
    { 'border border-gray-200': props.bordered && props.showBorder !== false }
  ])

  const getColumnValue = (record: any, column: TableColumn): any => {
    if (!record || !column) return ''
    return record[column.dataIndex || column.key] ?? ''
  }

  const getDisplayValue = (record: any, column: TableColumn): any => {
    const value = getColumnValue(record, column)
    return column.formatter ? column.formatter(value, record) : value
  }

  const getCellClass = (record: any, column: TableColumn): string => [
    column.align ? alignClasses[column.align] : '',
    column.fixed ? 'g-table__cell--fixed' : '',
    typeof getColumnValue(record, column) === 'number' ? 'font-mono' : ''
  ].filter(Boolean).join(' ')

  const getHeaderCellClass = (column: TableColumn, sortKey: string): string => [
    column.align ? alignClasses[column.align] : '',
    column.fixed ? 'g-table__cell--fixed' : '',
    column.sortable ? 'cursor-pointer select-none' : '',
    sortKey === column.key ? 'bg-blue-50' : ''
  ].filter(Boolean).join(' ')

  const getColumnStyle = (column: TableColumn): CSSProperties => {
    const style: CSSProperties = { width: column.width }
    if (!column.fixed) return style
    const index = safeColumns.value.findIndex(col => col.key === column.key)
    const siblings = column.fixed === 'left' ? safeColumns.value.slice(0, index) : safeColumns.value.slice(index + 1)
    const widths = siblings.filter(col => col.fixed === column.fixed).map(col => col.width!)
    if (column.fixed === 'left' && props.showRowNumber) widths.unshift('4rem')
    style[column.fixed] = widths.length ? `calc(${widths.join(' + ')})` : '0px'
    return style
  }

  return { currentColumnWidths, safeColumns, tableClasses, getColumnValue, getDisplayValue,
    getCellClass, getHeaderCellClass, getColumnStyle }
}
