/**
 * 列表/表格通用纯函数：取值、比较、过滤、排序、分页、键生成。
 * 不依赖 Vue 与 DOM，供 GDataTable/GTreeTable/GPickList/GOrderList/GDataView 复用。
 */
import type { ListFilterMatchMode } from '../types'

export function resolveFieldValue(
  data: any,
  field: string | ((data: any) => any) | undefined | null
): any {
  if (field === undefined || field === null) return undefined
  if (typeof field === 'function') return field(data)
  return String(field)
    .split('.')
    .reduce((acc: any, part: string) => (acc == null ? undefined : acc[part]), data)
}

export function getItemKey(
  item: any,
  index: number,
  dataKey?: string | ((data: any) => any) | null
): string | number {
  if (dataKey === undefined || dataKey === null) return index
  return String(resolveFieldValue(item, dataKey))
}

/** 选中态判等键：无 dataKey 时返回项本身（按引用判等） */
export function selectionKey(item: any, dataKey?: string | ((data: any) => any) | null): any {
  if (dataKey === undefined || dataKey === null) return item
  return resolveFieldValue(item, dataKey)
}

/** null/undefined 恒排前（基准升序），由 sortByMeta 按 nullSortOrder 翻转 */
export function compareValues(a: any, b: any, locale?: string): number {
  if (a == null && b == null) return 0
  if (a == null) return -1
  if (b == null) return 1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
  return String(a).localeCompare(String(b), locale, { numeric: true, sensitivity: 'base' })
}

export interface SortMetaLike {
  field: string | ((data: any) => any)
  order: number | null
}

export interface SortOptions {
  locale?: string
  nullSortOrder?: number
}

/** 多字段稳定排序；order 为 0 或 null 的字段跳过 */
export function sortByMeta<T>(items: T[], metas: SortMetaLike[], options: SortOptions = {}): T[] {
  const { locale, nullSortOrder = 1 } = options
  const active = metas.filter(meta => meta && meta.order != null && meta.order !== 0)
  if (!items || items.length < 2 || active.length === 0) return [...(items ?? [])]
  return [...items].sort((a, b) => {
    for (const meta of active) {
      const va = resolveFieldValue(a, meta.field)
      const vb = resolveFieldValue(b, meta.field)
      let result: number
      if (va == null && vb == null) result = 0
      else if (va == null) result = nullSortOrder * -1
      else if (vb == null) result = nullSortOrder
      else result = compareValues(va, vb, locale)
      if (result !== 0) return result * ((meta.order ?? 1) >= 0 ? 1 : -1)
    }
    return 0
  })
}

export function paginateSlice<T>(items: T[], first: number, rows: number): T[] {
  if (!items) return []
  if (rows <= 0) return items
  return items.slice(Math.max(0, first), Math.max(0, first) + rows)
}

export function pageCountOf(totalRecords: number, rows: number): number {
  if (rows <= 0) return totalRecords > 0 ? 1 : 0
  return Math.ceil(totalRecords / rows)
}

export function clampFirst(first: number, rows: number, totalRecords: number): number {
  if (rows <= 0) return 0
  const pageCount = pageCountOf(totalRecords, rows)
  const maxFirst = Math.max(0, (pageCount - 1) * rows)
  return Math.min(Math.max(0, first), maxFirst)
}

function normalizeText(value: any): string {
  if (value === undefined || value === null) return ''
  return String(value).toLocaleLowerCase()
}

/** 通用匹配：字符串按 locale 小写比较，数字/布尔/日期按值比较 */
export function matchValue(
  value: any,
  filter: any,
  matchMode: ListFilterMatchMode | string = 'contains',
  locale?: string
): boolean {
  if (filter === undefined || filter === null || filter === '') return true
  if (value === undefined || value === null) {
    return matchMode === 'notContains' || matchMode === 'notEquals'
  }
  switch (matchMode) {
    case 'equals':
      if (value instanceof Date || filter instanceof Date) {
        return new Date(value).getTime() === new Date(filter).getTime()
      }
      if (typeof value === 'number' || typeof filter === 'number') {
        return Number(value) === Number(filter)
      }
      return normalizeText(value) === normalizeText(filter)
    case 'notEquals':
      return !matchValue(value, filter, 'equals', locale)
    case 'startsWith':
      return normalizeText(value).startsWith(normalizeText(filter))
    case 'endsWith':
      return normalizeText(value).endsWith(normalizeText(filter))
    case 'notContains':
      return !normalizeText(value).includes(normalizeText(filter))
    case 'lt':
      return compareValues(value, filter, locale) < 0
    case 'lte':
      return compareValues(value, filter, locale) <= 0
    case 'gt':
      return compareValues(value, filter, locale) > 0
    case 'gte':
      return compareValues(value, filter, locale) >= 0
    case 'in':
      return Array.isArray(filter) && filter.some(item => matchValue(value, item, 'equals', locale))
    case 'between': {
      if (!Array.isArray(filter) || filter.length < 2) return true
      return compareValues(value, filter[0], locale) >= 0 && compareValues(value, filter[1], locale) <= 0
    }
    case 'dateIs':
      return matchValue(value, filter, 'equals', locale)
    case 'dateIsNot':
      return !matchValue(value, filter, 'dateIs', locale)
    case 'dateBefore':
      return new Date(value).getTime() < new Date(filter).getTime()
    case 'dateAfter':
      return new Date(value).getTime() > new Date(filter).getTime()
    case 'contains':
    default:
      return normalizeText(value).includes(normalizeText(filter))
  }
}

export interface FilterListOptions {
  query?: string | null
  fields?: (string | ((data: any) => any))[]
  matchMode?: ListFilterMatchMode | string
  locale?: string
}

export function filterList<T>(items: T[], options: FilterListOptions = {}): T[] {
  const { query, fields = [], matchMode = 'contains', locale } = options
  if (!query) return [...(items ?? [])]
  if (!items || items.length === 0) return []
  if (fields.length === 0) return [...items]
  return items.filter(item =>
    fields.some(field => matchValue(resolveFieldValue(item, field), query, matchMode, locale))
  )
}

/** 深度相等（用于 compareSelectionBy=deepEquals） */
export function deepEquals(a: any, b: any): boolean {
  if (a === b) return true
  if (a == null || b == null) return false
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime()
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => deepEquals(item, b[i]))
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a)
    const keysB = Object.keys(b)
    if (keysA.length !== keysB.length) return false
    return keysA.every(key => deepEquals(a[key], b[key]))
  }
  return false
}
