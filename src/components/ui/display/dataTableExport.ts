/**
 * GDataTable CSV 导出纯逻辑：列筛选、转义与 CSV 文本拼装（\r\n 行分隔）。
 * 下载动作由 downloadCsvText 完成（测试中可 spy createObjectURL/click）。
 */
import type { ColumnProps } from '../types'
import { resolveFieldValue } from './listUtils'

export interface ToCSVOptions {
  columns: ColumnProps[]
  rows: any[]
  csvSeparator?: string
  exportFunction?: (options: { data: any; field: string }) => any
}

export function escapeCsvValue(value: any, separator: string): string {
  if (value === undefined || value === null) return ''
  const text = String(value)
  if (text.includes(separator) || text.includes('"') || text.includes('\n') || text.includes('\r')) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function exportableColumns(columns: ColumnProps[]): ColumnProps[] {
  return columns.filter(column => column.exportable !== false && (column.field !== undefined || column.columnKey !== undefined))
}

function headerText(column: ColumnProps): string {
  if (column.exportHeader !== undefined) return column.exportHeader
  if (column.header !== undefined) return column.header
  return typeof column.field === 'string' ? column.field : ''
}

function cellText(column: ColumnProps, row: any, exportFunction?: ToCSVOptions['exportFunction']): string {
  if (typeof column.field === 'string' && exportFunction) {
    return String(exportFunction({ data: row, field: column.field }) ?? '')
  }
  if (column.field === undefined) return ''
  const value = resolveFieldValue(row, column.field)
  return value === undefined || value === null ? '' : String(value)
}

export function toCSV(options: ToCSVOptions): string {
  const columns = exportableColumns(options.columns)
  if (columns.length === 0) return ''
  const separator = options.csvSeparator ?? ','
  const lines: string[] = []
  lines.push(columns.map(column => escapeCsvValue(headerText(column), separator)).join(separator))
  for (const row of options.rows ?? []) {
    lines.push(
      columns.map(column => escapeCsvValue(cellText(column, row, options.exportFunction), separator)).join(separator)
    )
  }
  if (columns.some(column => column.exportFooter !== undefined)) {
    lines.push(columns.map(column => escapeCsvValue(column.exportFooter ?? '', separator)).join(separator))
  }
  return lines.join('\r\n')
}

/** 触发浏览器下载（测试可 spy createObjectURL/click） */
export function downloadCsvText(csvText: string, filename: string): void {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
