/**
 * GDataTable 扁平行模型：把「数据行 + 行展开 + 行分组」统一成可渲染的 flatRows。
 * 表体/分组/虚拟滚动统一消费该模型，新增特性只加流水线阶段。
 */
import type { DataTableExpandedRows, DataTableRowGroupMode } from '../types'
import { deepEquals, getItemKey, resolveFieldValue } from './listUtils'

export type FlatRowType = 'data' | 'expansion' | 'group' | 'groupFooter'

export interface FlatRow {
  type: FlatRowType
  row?: any
  groupValue?: any
  index: number
  dataIndex: number
  level: number
  expanded?: boolean
  expandable?: boolean
  /** rowspan 分组模式：分组字段列在首行渲染的合并行数，非首行为 0 */
  groupSpan?: number
}

export interface BuildFlatRowsOptions {
  expandedRows?: DataTableExpandedRows | null
  dataKey?: string | ((data: any) => any) | null
  rowGroupMode?: DataTableRowGroupMode | null
  groupRowsBy?: string | string[] | ((data: any) => any) | null
  expandableRowGroups?: boolean
  expandedRowGroups?: DataTableExpandedRows | null
  withGroupFooter?: boolean
}

export function isRowExpanded(
  expandedRows: DataTableExpandedRows | null | undefined,
  row: any,
  dataKey: any,
  index = -1
): boolean {
  if (!expandedRows) return false
  if (Array.isArray(expandedRows)) return expandedRows.some(item => deepEquals(item, row))
  const key = getItemKey(row, index, dataKey)
  return !!expandedRows[String(key)]
}

export function isRowGroupExpanded(expandedRowGroups: DataTableExpandedRows | null | undefined, groupValue: any): boolean {
  if (!expandedRowGroups) return false
  if (Array.isArray(expandedRowGroups)) return expandedRowGroups.some(value => deepEquals(value, groupValue))
  return !!expandedRowGroups[String(groupValue)]
}

export function groupValueOf(row: any, groupRowsBy: string | string[] | ((data: any) => any) | null | undefined): any {
  if (!groupRowsBy) return undefined
  if (Array.isArray(groupRowsBy)) return groupRowsBy.map(field => resolveFieldValue(row, field))
  return resolveFieldValue(row, groupRowsBy)
}

export function buildFlatRows(rows: any[], options: BuildFlatRowsOptions = {}): FlatRow[] {
  const result: FlatRow[] = []
  const data = rows ?? []
  const grouping = !!options.rowGroupMode && !!options.groupRowsBy

  const pushDataRow = (row: any, dataIndex: number, level: number, groupSpan?: number) => {
    result.push({
      type: 'data',
      row,
      index: result.length,
      dataIndex,
      level,
      groupSpan
    })
    if (isRowExpanded(options.expandedRows, row, options.dataKey, dataIndex)) {
      result.push({
        type: 'expansion',
        row,
        index: result.length,
        dataIndex,
        level,
        expanded: true
      })
    }
  }

  if (!grouping) {
    data.forEach((row, dataIndex) => pushDataRow(row, dataIndex, 0))
    return result
  }

  // 分组：连续相同 groupValue 归为一组（PrimeVue 要求数据已按分组字段排序）
  let groupStart = 0
  let currentValue: any = undefined
  let hasCurrent = false

  const flushGroup = (endExclusive: number) => {
    if (!hasCurrent) return
    const groupRows = data.slice(groupStart, endExclusive)
    const collapsed =
      !!options.expandableRowGroups && !isRowGroupExpanded(options.expandedRowGroups, currentValue)
    if (options.rowGroupMode === 'subheader') {
      result.push({
        type: 'group',
        row: groupRows[0],
        groupValue: currentValue,
        index: result.length,
        dataIndex: -1,
        level: 0,
        expandable: !!options.expandableRowGroups,
        expanded: !collapsed
      })
    }
    if (!collapsed) {
      groupRows.forEach((row, offset) => {
        const dataIndex = groupStart + offset
        const span = options.rowGroupMode === 'rowspan' ? (offset === 0 ? groupRows.length : 0) : undefined
        pushDataRow(row, dataIndex, 0, span)
      })
    }
    if (options.rowGroupMode === 'subheader' && options.withGroupFooter) {
      result.push({
        type: 'groupFooter',
        row: groupRows[groupRows.length - 1],
        groupValue: currentValue,
        index: result.length,
        dataIndex: -1,
        level: 0
      })
    }
  }

  data.forEach((row, dataIndex) => {
    const value = groupValueOf(row, options.groupRowsBy)
    if (!hasCurrent || !deepEquals(value, currentValue)) {
      flushGroup(dataIndex)
      currentValue = value
      hasCurrent = true
      groupStart = dataIndex
    }
  })
  flushGroup(data.length)
  return result
}

/** 解析像素宽度（number 或 "Npx" 字符串），其它单位返回 undefined */
export function parsePxWidth(value: unknown, rootFontSize = 16): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  const px = text.match(/^(\d+(?:\.\d+)?)px$/)
  if (px) return Number(px[1])
  // rem/em 按根字号折算（默认 16px），冻结偏移只需要近似布局值
  const em = text.match(/^(\d+(?:\.\d+)?)(r?em)$/)
  return em ? Number(em[1]) * rootFontSize : undefined
}

export interface FrozenOffsetColumn {
  uid: number | string
  props: {
    frozen?: boolean
    alignFrozen?: 'left' | 'right'
    style?: unknown
    headerStyle?: unknown
  }
}

/**
 * 冻结列 sticky 偏移：按列顺序累计同侧已冻结列的宽度。
 * 宽度来源：widthOf（如 resize 宽度表）→ 列 style.width → headerStyle.width → 0。
 * 未声明像素宽度时按 0 累计（首个冻结列正确，后续同侧冻结列需显式宽度）。
 * 返回以列 props 对象为键的 Map（行/表头按 props 身份直查）。
 */
export function computeFrozenOffsets<T extends FrozenOffsetColumn>(
  columns: T[],
  widthOf?: (column: T) => number | undefined
): Map<object, number> {
  const styleWidth = (value: unknown): number | undefined =>
    typeof value === 'object' && value !== null ? parsePxWidth((value as Record<string, unknown>).width) : undefined
  const width = (column: T): number =>
    widthOf?.(column) ?? styleWidth(column.props.style) ?? styleWidth(column.props.headerStyle) ?? 0

  const offsets = new Map<object, number>()
  let left = 0
  for (const column of columns) {
    if (!column.props.frozen || column.props.alignFrozen === 'right') continue
    offsets.set(column.props, left)
    left += width(column)
  }
  let right = 0
  for (let i = columns.length - 1; i >= 0; i--) {
    const column = columns[i]
    if (!column.props.frozen || column.props.alignFrozen !== 'right') continue
    offsets.set(column.props, right)
    right += width(column)
  }
  return offsets
}
