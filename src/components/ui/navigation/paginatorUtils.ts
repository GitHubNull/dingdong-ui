/**
 * GPaginator 纯逻辑：模板解析、页码窗口、页报告、首页索引钳制。
 */
import type { PageEvent, PaginatorTemplateToken } from '../types'
import { clampFirst, pageCountOf } from '../display/listUtils'

// 与 PrimeVue v5 默认模板一致：页码链接 + 每页条数下拉（默认不含页码报告，
// 报告需在 template 中显式声明 CurrentPageReport）
export const DEFAULT_PAGINATOR_TEMPLATE =
  'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown'

const TOKENS: PaginatorTemplateToken[] = [
  'FirstPageLink',
  'PrevPageLink',
  'PageLinks',
  'NextPageLink',
  'LastPageLink',
  'RowsPerPageDropdown',
  'JumpToPageDropdown',
  'JumpToPageInput',
  'CurrentPageReport'
]

/** 解析模板字符串为 token 序列；未知 token 丢弃，空结果回默认模板 */
export function parsePaginatorTemplate(template?: string | null): PaginatorTemplateToken[] {
  const source = (template ?? '').trim() || DEFAULT_PAGINATOR_TEMPLATE
  const tokens = source
    .split(/\s+/)
    .filter((part): part is PaginatorTemplateToken => (TOKENS as string[]).includes(part))
  return tokens.length > 0 ? tokens : [...TOKENS.slice(0, 5)]
}

/** template 支持按断点对象配置：取不超过当前宽度的最大断点 */
export function resolvePaginatorTemplate(
  template: string | Record<string, string> | undefined | null,
  width?: number
): string {
  if (!template) return DEFAULT_PAGINATOR_TEMPLATE
  if (typeof template === 'string') return template
  const entries = Object.entries(template)
    .map(([key, value]) => ({ min: Number.parseFloat(key) || 0, value }))
    .sort((a, b) => a.min - b.min)
  const w = width ?? Number.POSITIVE_INFINITY
  const matched = [...entries].reverse().find(entry => w >= entry.min)
  return matched?.value ?? entries[0]?.value ?? DEFAULT_PAGINATOR_TEMPLATE
}

export function paginatorState(first: number, rows: number, totalRecords: number): PageEvent {
  const pageCount = pageCountOf(totalRecords, rows)
  const safeFirst = clampFirst(first, rows, totalRecords)
  const page = rows > 0 ? Math.floor(safeFirst / rows) : 0
  return { first: safeFirst, rows, page, pageCount }
}

/** 当前页附近的页码窗口（0 基），最多 pageLinkSize 个 */
export function buildPageLinks(page: number, pageCount: number, pageLinkSize: number): number[] {
  if (pageCount <= 0) return []
  const visible = Math.min(Math.max(1, pageLinkSize), pageCount)
  let start = page - Math.floor((visible - 1) / 2)
  start = Math.max(0, Math.min(start, pageCount - visible))
  return Array.from({ length: visible }, (_, i) => start + i)
}

export interface PageReportState {
  first: number
  rows: number
  totalRecords: number
  page: number
  pageCount: number
}

export function formatPageReport(template: string, state: PageReportState): string {
  const last = state.rows > 0 ? Math.min(state.first + state.rows, state.totalRecords) : state.totalRecords
  // {first} 为 1 基展示值（对齐 PrimeVue “Showing 1 to 10”）；空数据时显示 0
  const firstDisplay = state.totalRecords > 0 ? state.first + 1 : 0
  return template
    .replace(/\{currentPage\}/g, String(state.page + 1))
    .replace(/\{totalPages\}/g, String(state.pageCount))
    .replace(/\{rows\}/g, String(state.rows))
    .replace(/\{first\}/g, String(firstDisplay))
    .replace(/\{last\}/g, String(last))
    .replace(/\{totalRecords\}/g, String(state.totalRecords))
}
