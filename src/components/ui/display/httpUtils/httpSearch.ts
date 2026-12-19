/**
 * 报文搜索引擎：query + options → RegExp 构建、全量匹配、next/prev、偏移→行列映射。
 */
import type { HighlightLine, SearchMatch, SearchOptions, SearchState } from './httpTypes'
import { offsetToPosition } from './httpHighlight'

export const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  regex: false,
  caseSensitive: false,
  wholeWord: false
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function buildSearchRegExp(query: string, options: SearchOptions): { regex?: RegExp; error?: string } {
  if (query === '') return { error: 'empty' }
  let source = options.regex ? query : escapeRegExp(query)
  if (options.wholeWord) source = `\\b(?:${source})\\b`
  try {
    return { regex: new RegExp(source, options.caseSensitive ? 'g' : 'gi') }
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) }
  }
}

/** 在行模型纯文本上执行全量匹配 */
export function searchLines(lines: HighlightLine[], query: string, options: SearchOptions): SearchState {
  const state: SearchState = { query, options: { ...options }, matches: [], activeIndex: -1 }
  if (query === '') return state
  const { regex, error } = buildSearchRegExp(query, options)
  if (error || !regex) {
    if (error !== 'empty') state.error = error
    return state
  }
  const text = lines.map(l => l.text).join('\n')
  for (const m of text.matchAll(regex)) {
    const start = m.index ?? 0
    const end = start + m[0].length
    // 零宽匹配防死循环（matchAll 已处理推进，但跳过零宽结果）
    if (end === start) continue
    const pos = offsetToPosition(lines, start)
    state.matches.push({ start, end, line: pos.line, column: pos.column })
  }
  if (state.matches.length > 0) state.activeIndex = 0
  return state
}

export function nextMatch(state: SearchState): SearchState {
  if (state.matches.length === 0) return state
  return { ...state, activeIndex: (state.activeIndex + 1) % state.matches.length }
}

export function prevMatch(state: SearchState): SearchState {
  if (state.matches.length === 0) return state
  return { ...state, activeIndex: (state.activeIndex - 1 + state.matches.length) % state.matches.length }
}

/** 当前匹配 */
export function activeMatch(state: SearchState): SearchMatch | null {
  if (state.activeIndex < 0 || state.activeIndex >= state.matches.length) return null
  return state.matches[state.activeIndex]
}
