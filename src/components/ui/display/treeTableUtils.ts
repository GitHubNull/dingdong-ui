/**
 * GTreeTable 纯逻辑：逐层排序与按列筛选（lenient/strict）。
 * 复用 DataTable 的筛选/排序原语，保持两表语义一致。
 */
import type { DataTableFilterMeta, DataTableSortMeta, TreeFilterMode, TreeNode } from '../types'
import { defaultMatchMode, isEmptyFilterValue, isFilterMeta, type ColumnFilterConfig } from './dataTableFilter'
import { compareValues, matchValue, resolveFieldValue } from './listUtils'
import type { SortState } from './dataTableSort'
import { treeTableSourceNode } from './treeTableIdentity'

function columnField(key: string, columns: ColumnFilterConfig[] | undefined): string | ((data: any) => any) {
  const column = columns?.find(c => c.columnKey === key || (typeof c.field === 'string' && c.field === key))
  return column?.filterField ?? column?.field ?? key
}

function nodeMatchesFilters(
  node: TreeNode,
  filters: DataTableFilterMeta,
  columns: ColumnFilterConfig[] | undefined,
  locale?: string
): boolean {
  return Object.keys(filters).every(key => {
    if (key === 'global') return true
    const meta = filters[key]
    if (!meta) return true
    const field = columnField(key, columns)
    const value = resolveFieldValue(treeTableSourceNode(node), field)
    if (isFilterMeta(meta)) {
      const constraints = (meta.constraints ?? []).filter(c => !isEmptyFilterValue(c.value))
      if (constraints.length === 0) return true
      const results = constraints.map(c => matchValue(value, c.value, c.matchMode || 'contains', locale))
      return (meta.operator ?? 'and') === 'or' ? results.some(Boolean) : results.every(Boolean)
    }
    if (isEmptyFilterValue(meta.value)) return true
    return matchValue(value, meta.value, meta.matchMode || defaultMatchMode(undefined), locale)
  })
}

function hasActiveColumnFilter(filters: DataTableFilterMeta | undefined | null): boolean {
  if (!filters) return false
  return Object.keys(filters).some(key => {
    if (key === 'global') return false
    const meta = filters[key]
    if (!meta) return false
    if (isFilterMeta(meta)) return (meta.constraints ?? []).some(c => !isEmptyFilterValue(c.value))
    return !isEmptyFilterValue(meta.value)
  })
}

/** TreeTable 列筛选：lenient 命中保留整棵子树；strict 只保留命中链 */
export function filterTreeTableNodes(
  nodes: TreeNode[] | undefined,
  filters: DataTableFilterMeta | undefined | null,
  options: { columns?: ColumnFilterConfig[]; locale?: string; mode?: TreeFilterMode } = {}
): TreeNode[] {
  const source = nodes ?? []
  if (!hasActiveColumnFilter(filters)) return [...source]
  const mode = options.mode ?? 'lenient'
  const visit = (list: TreeNode[]): TreeNode[] => {
    const result: TreeNode[] = []
    for (const node of list) {
      const matched = nodeMatchesFilters(node, filters!, options.columns, options.locale)
      if (matched && mode === 'lenient') {
        result.push(node)
        continue
      }
      const children = node.children?.length ? visit(node.children) : []
      if (matched || children.length > 0) {
        result.push({ ...node, children })
      }
    }
    return result
  }
  return visit(source)
}

function compareByField(a: TreeNode, b: TreeNode, meta: DataTableSortMeta, locale?: string): number {
  const va = resolveFieldValue(treeTableSourceNode(a), meta.field)
  const vb = resolveFieldValue(treeTableSourceNode(b), meta.field)
  return compareValues(va, vb, locale) * (meta.order ?? 0)
}

/** 逐层排序：每个兄弟层按 sortState 排序，children 递归 */
export function sortTreeTableNodes(
  nodes: TreeNode[] | undefined,
  state: SortState,
  options: { sortMode?: 'single' | 'multiple'; locale?: string } = {}
): TreeNode[] {
  const source = nodes ?? []
  const metas: DataTableSortMeta[] =
    options.sortMode === 'multiple'
      ? (state.multiSortMeta ?? []).filter(meta => meta.order !== 0 && meta.order !== null)
      : state.sortField !== null && state.sortField !== undefined && state.sortOrder
        ? [{ field: state.sortField, order: state.sortOrder }]
        : []
  const sortLevel = (list: TreeNode[]): TreeNode[] => {
    const sorted =
      metas.length === 0
        ? [...list]
        : [...list].sort((a, b) => {
            for (const meta of metas) {
              const result = compareByField(a, b, meta, options.locale)
              if (result !== 0) return result
            }
            return 0
          })
    return sorted.map(node =>
      node.children?.length ? { ...node, children: sortLevel(node.children) } : node
    )
  }
  return sortLevel(source)
}
