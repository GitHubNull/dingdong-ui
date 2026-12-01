// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  DEFAULT_PAGINATOR_TEMPLATE,
  buildPageLinks,
  formatPageReport,
  paginatorState,
  parsePaginatorTemplate,
  resolvePaginatorTemplate
} from '@/components/ui/navigation/paginatorUtils'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('paginatorUtils', () => {
  it('parsePaginatorTemplate 缺省/空串回默认模板，未知 token 丢弃', () => {
    expect(parsePaginatorTemplate(undefined)).toEqual([
      'FirstPageLink',
      'PrevPageLink',
      'PageLinks',
      'NextPageLink',
      'LastPageLink',
      'CurrentPageReport',
      'RowsPerPageDropdown'
    ])
    expect(parsePaginatorTemplate('')).toHaveLength(7)
    expect(parsePaginatorTemplate('PrevPageLink UnknownToken CurrentPageReport')).toEqual([
      'PrevPageLink',
      'CurrentPageReport'
    ])
    expect(parsePaginatorTemplate('Nonsense')).toHaveLength(5)
  })

  it('resolvePaginatorTemplate 支持按断点对象取最大不超过宽度的模板', () => {
    expect(resolvePaginatorTemplate('PrevPageLink NextPageLink')).toBe('PrevPageLink NextPageLink')
    const template = {
      '0': 'PrevPageLink NextPageLink',
      '768': DEFAULT_PAGINATOR_TEMPLATE
    }
    expect(resolvePaginatorTemplate(template, 500)).toBe('PrevPageLink NextPageLink')
    expect(resolvePaginatorTemplate(template, 800)).toBe(DEFAULT_PAGINATOR_TEMPLATE)
    expect(resolvePaginatorTemplate(template)).toBe(DEFAULT_PAGINATOR_TEMPLATE)
  })

  it('paginatorState 计算页码并钳制越界 first', () => {
    expect(paginatorState(0, 10, 35)).toEqual({ first: 0, rows: 10, page: 0, pageCount: 4 })
    expect(paginatorState(30, 10, 35)).toEqual({ first: 30, rows: 10, page: 3, pageCount: 4 })
    expect(paginatorState(99, 10, 35)).toEqual({ first: 30, rows: 10, page: 3, pageCount: 4 })
    expect(paginatorState(0, 10, 0).pageCount).toBe(0)
  })

  it('buildPageLinks 生成居中窗口并钳制边界', () => {
    expect(buildPageLinks(5, 20, 5)).toEqual([3, 4, 5, 6, 7])
    expect(buildPageLinks(0, 20, 5)).toEqual([0, 1, 2, 3, 4])
    expect(buildPageLinks(19, 20, 5)).toEqual([15, 16, 17, 18, 19])
    expect(buildPageLinks(0, 3, 5)).toEqual([0, 1, 2])
    expect(buildPageLinks(0, 0, 5)).toEqual([])
  })

  it('formatPageReport 替换全部占位符', () => {
    const report = formatPageReport('{first}-{last} / {totalRecords} (第 {currentPage}/{totalPages} 页, {rows} 条/页)', {
      first: 10,
      rows: 10,
      totalRecords: 35,
      page: 1,
      pageCount: 4
    })
    expect(report).toBe('11-20 / 35 (第 2/4 页, 10 条/页)')
    const lastPage = formatPageReport('{first}-{last}', { first: 30, rows: 10, totalRecords: 35, page: 3, pageCount: 4 })
    expect(lastPage).toBe('31-35')
  })
})
