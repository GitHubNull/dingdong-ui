import type { CodeEditorTab } from '../../types/form'
import { findMatches, replaceMatches, replacementForMatch, type SearchMatch, type SearchQueryOptions } from './search'

export interface GlobalTabMatch {
  tabId: string
  tabLabel: string
  start: number
  end: number
  line: number
  column: number
  preview: string
}

export interface GlobalTabSearchResult {
  matches: GlobalTabMatch[]
  error: string
}

export function globalSearchQueryOptions(options: Omit<SearchQueryOptions, 'query'> & { query: string }): Omit<SearchQueryOptions, 'query'> & { query: string } {
  return options
}

export function findGlobalTabMatches(tabs: CodeEditorTab[], options: SearchQueryOptions): GlobalTabSearchResult {
  const matches: GlobalTabMatch[] = []
  let error = ''
  for (const tab of tabs) {
    const result = findMatches(tab.content, options)
    if (result.error) {
      error = result.error
      break
    }
    for (const m of result.matches) {
      const before = tab.content.slice(0, m.start)
      const lineIndex = before.split('\n').length - 1
      const lineStart = before.lastIndexOf('\n') + 1
      let lineEnd = tab.content.indexOf('\n', m.end)
      if (lineEnd === -1) lineEnd = tab.content.length
      const rawPreview = tab.content.slice(lineStart, lineEnd)
      const preview = rawPreview.length > 160 ? `${rawPreview.slice(0, 160)}…` : rawPreview
      matches.push({
        tabId: tab.id,
        tabLabel: tab.label,
        start: m.start,
        end: m.end,
        line: lineIndex + 1,
        column: m.start - lineStart + 1,
        preview
      })
    }
  }
  return { matches, error }
}

function toSimpleMatch(m: GlobalTabMatch): SearchMatch {
  return { start: m.start, end: m.end }
}

export function replaceSingleGlobalMatch(
  tabs: CodeEditorTab[],
  match: GlobalTabMatch,
  replacement: string,
  options: SearchQueryOptions
): CodeEditorTab[] {
  return tabs.map(tab => {
    if (tab.id !== match.tabId) return tab
    const current = findMatches(tab.content, options).matches.find(m => m.start === match.start && m.end === match.end) || toSimpleMatch(match)
    const text = tab.content
    const nextText = text.slice(0, current.start) + replacementForMatch(text, current, replacement, options) + text.slice(current.end)
    return { ...tab, content: nextText }
  })
}

export function replaceAllGlobalMatches(
  tabs: CodeEditorTab[],
  queryOptions: SearchQueryOptions,
  replacement: string
): { tabs: CodeEditorTab[]; replacedCount: number } {
  let replacedCount = 0
  const nextTabs = tabs.map(tab => {
    const found = findMatches(tab.content, queryOptions)
    if (!found.matches.length) return tab
    replacedCount += found.matches.length
    return { ...tab, content: replaceMatches(tab.content, found.matches, replacement, queryOptions) }
  })
  return { tabs: nextTabs, replacedCount }
}
