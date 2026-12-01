/**
 * GDataTable 筛选纯逻辑：全局筛选 + 列筛选（单值/多约束）。
 */
import type { DataTableFilterMeta, FilterConstraint, FilterMeta, FilterOperator } from '../types'
import { matchValue, resolveFieldValue } from './listUtils'

export interface ColumnFilterConfig {
  field?: string | ((data: any) => any)
  columnKey?: string
  filterField?: string | ((data: any) => any)
  filterMatchMode?: string
  excludeGlobalFilter?: boolean
  dataType?: string
}

export interface ApplyFiltersOptions {
  locale?: string
  globalFilterFields?: (string | ((data: any) => any))[]
  columns?: ColumnFilterConfig[]
}

export function defaultMatchMode(dataType?: string): string {
  switch (dataType) {
    case 'numeric':
      return 'equals'
    case 'date':
      return 'dateIs'
    case 'boolean':
      return 'equals'
    default:
      return 'contains'
  }
}

export function isEmptyFilterValue(value: any): boolean {
  if (value === undefined || value === null || value === '') return true
  if (Array.isArray(value)) return value.length === 0 || value.every(isEmptyFilterValue)
  return false
}

export function isFilterMeta(meta: FilterMeta | FilterConstraint | undefined): meta is FilterMeta {
  return !!meta && typeof meta === 'object' && Array.isArray((meta as FilterMeta).constraints)
}

function findColumn(columns: ColumnFilterConfig[] | undefined, key: string): ColumnFilterConfig | undefined {
  if (!columns) return undefined
  return columns.find(
    column =>
      column.columnKey === key ||
      (typeof column.field === 'string' && column.field === key)
  )
}

function applyConstraintValue(value: any, constraint: FilterConstraint, locale?: string): boolean {
  if (!constraint || isEmptyFilterValue(constraint.value)) return true
  return matchValue(value, constraint.value, constraint.matchMode || 'contains', locale)
}

function applyColumnFilter<T>(items: T[], key: string, meta: FilterMeta | FilterConstraint, options: ApplyFiltersOptions): T[] {
  const column = findColumn(options.columns, key)
  const field = column?.filterField ?? column?.field ?? key
  const mode = column?.filterMatchMode
  const filtered = items.filter(item => {
    const value = resolveFieldValue(item, field)
    if (isFilterMeta(meta)) {
      const constraints = (meta.constraints ?? []).filter(c => !isEmptyFilterValue(c.value))
      if (constraints.length === 0) return true
      const operator: FilterOperator = meta.operator ?? 'and'
      const results = constraints.map(c =>
        applyConstraintValue(value, { ...c, matchMode: c.matchMode || mode || 'contains' }, options.locale)
      )
      return operator === 'or' ? results.some(Boolean) : results.every(Boolean)
    }
    if (isEmptyFilterValue(meta.value)) return true
    return applyConstraintValue(value, { ...meta, matchMode: meta.matchMode || mode || 'contains' }, options.locale)
  })
  return filtered
}

export function applyFilters<T>(items: T[], filters: DataTableFilterMeta | undefined | null, options: ApplyFiltersOptions = {}): T[] {
  let result = [...(items ?? [])]
  if (!filters) return result

  for (const key of Object.keys(filters)) {
    if (key === 'global') continue
    const meta = filters[key]
    if (!meta) continue
    result = applyColumnFilter(result, key, meta, options)
  }

  const global = filters.global
  if (global && !isEmptyFilterValue(global.value)) {
    const fields = (options.globalFilterFields ?? []).filter(Boolean)
    if (fields.length > 0) {
      const mode = global.matchMode || 'contains'
      result = result.filter(item =>
        fields.some(field => matchValue(resolveFieldValue(item, field), global.value, mode, options.locale))
      )
    }
  }
  return result
}

/** 归一化某列的筛选状态为 FilterMeta（供筛选菜单编辑） */
export function getFilterMeta(filters: DataTableFilterMeta | undefined | null, field: string): FilterMeta {
  const meta = filters?.[field]
  if (isFilterMeta(meta)) {
    return {
      operator: meta.operator ?? 'and',
      constraints: (meta.constraints ?? []).map(c => ({ ...c }))
    }
  }
  if (meta && !isFilterMeta(meta)) {
    return { operator: 'and', constraints: [{ ...meta }] }
  }
  return { operator: 'and', constraints: [] }
}

export function cloneFilters(filters: DataTableFilterMeta | undefined | null): DataTableFilterMeta {
  const result: DataTableFilterMeta = {}
  if (!filters) return result
  for (const key of Object.keys(filters)) {
    const meta = filters[key]
    if (!meta) continue
    if (isFilterMeta(meta)) {
      result[key] = {
        operator: meta.operator ?? 'and',
        constraints: (meta.constraints ?? []).map(c => ({ ...c }))
      }
    } else {
      result[key] = { ...meta }
    }
  }
  return result
}

export function hasActiveFilter(filters: DataTableFilterMeta | undefined | null): boolean {
  if (!filters) return false
  return Object.keys(filters).some(key => {
    const meta = filters[key]
    if (!meta) return false
    if (isFilterMeta(meta)) return (meta.constraints ?? []).some(c => !isEmptyFilterValue(c.value))
    return !isEmptyFilterValue(meta.value)
  })
}
