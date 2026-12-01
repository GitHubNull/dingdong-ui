/**
 * GDataTable 排序纯逻辑：单列/多列排序、预排序、可清除排序的状态迁移。
 */
import type { DataTableSortMeta, SortOrder } from '../types'
import { sortByMeta } from './listUtils'

export interface SortState {
  sortField: string | ((data: any) => any) | null
  sortOrder: SortOrder | null
  multiSortMeta: DataTableSortMeta[] | null
}

export interface SortChange {
  sortField: string | ((data: any) => any) | null
  sortOrder: SortOrder | null
  multiSortMeta: DataTableSortMeta[] | null
}

/** 点击列头后的下一状态：asc → desc → (removable ? null : asc) */
export function nextSortOrder(current: SortOrder | null | undefined, removableSort: boolean): SortOrder | null {
  if (current === 1) return -1
  if (current === -1) return removableSort ? null : 1
  return 1
}

export function fieldEquals(
  a: string | ((data: any) => any) | null | undefined,
  b: string | ((data: any) => any) | null | undefined
): boolean {
  return a === b
}

/** 单列排序：点击 field 后得到新的排序状态 */
export function toggleSingleSort(
  state: SortState,
  field: string | ((data: any) => any),
  removableSort: boolean,
  defaultSortOrder: SortOrder = 1
): SortChange {
  const isSame = fieldEquals(state.sortField, field)
  const order = isSame ? nextSortOrder(state.sortOrder, removableSort) : defaultSortOrder
  if (order === null) {
    return { sortField: null, sortOrder: null, multiSortMeta: null }
  }
  return { sortField: field, sortOrder: order, multiSortMeta: null }
}

/** 多列排序：同字段翻转，异字段追加/更新 multiSortMeta */
export function toggleMultiSort(
  state: SortState,
  field: string | ((data: any) => any),
  removableSort: boolean,
  defaultSortOrder: SortOrder = 1
): SortChange {
  const metas = state.multiSortMeta ? [...state.multiSortMeta] : []
  const index = metas.findIndex(meta => fieldEquals(meta.field, field))
  if (index >= 0) {
    const order = nextSortOrder(metas[index].order, removableSort)
    if (order === null) metas.splice(index, 1)
    else metas[index] = { ...metas[index], order }
  } else {
    metas.push({ field, order: defaultSortOrder })
  }
  const last = metas.length > 0 ? metas[metas.length - 1] : null
  return {
    sortField: last ? last.field : null,
    sortOrder: last ? last.order : null,
    multiSortMeta: metas.length > 0 ? metas : null
  }
}

/** 归一化排序状态为 meta 列表（单列排序也转成单元素 meta） */
export function toSortMetas(state: SortState): DataTableSortMeta[] {
  if (state.multiSortMeta && state.multiSortMeta.length > 0) return state.multiSortMeta
  if (state.sortField != null && state.sortOrder != null && state.sortOrder !== 0) {
    return [{ field: state.sortField, order: state.sortOrder }]
  }
  return []
}

export interface ApplySortOptions {
  sortMode?: 'single' | 'multiple'
  locale?: string
  nullSortOrder?: number
}

export function applySort<T>(items: T[], state: SortState, options: ApplySortOptions = {}): T[] {
  const metas = toSortMetas(state)
  if (metas.length === 0) return [...(items ?? [])]
  return sortByMeta(items, metas, { locale: options.locale, nullSortOrder: options.nullSortOrder })
}

/** 预排序：sortMode=multiple 时使用 multiSortMeta，否则 sortField/sortOrder */
export function resolveInitialSortState(props: {
  sortField?: string | ((data: any) => any) | null
  sortOrder?: SortOrder | null
  multiSortMeta?: DataTableSortMeta[]
  sortMode?: 'single' | 'multiple'
}): SortState {
  if (props.sortMode === 'multiple') {
    return {
      sortField: props.sortField ?? null,
      sortOrder: props.sortOrder ?? null,
      multiSortMeta: props.multiSortMeta ? [...props.multiSortMeta] : null
    }
  }
  return {
    sortField: props.sortField ?? null,
    sortOrder: props.sortOrder ?? null,
    multiSortMeta: null
  }
}
