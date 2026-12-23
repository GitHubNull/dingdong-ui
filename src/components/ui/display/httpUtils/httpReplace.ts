import { buildSearchRegExp } from './httpSearch'
import type { SearchOptions } from './httpTypes'

export type HttpReplaceScope = 'all' | 'selection'
export type HttpReplaceAction = 'current' | 'prev' | 'next' | 'all'

export interface TextRange {
  start: number
  end: number
}

export interface TextReplaceMatch {
  start: number
  end: number
  text: string
}

export interface HttpReplaceRequest {
  query: string
  options: SearchOptions
  replacement: string
  scope: HttpReplaceScope
  action: HttpReplaceAction
}

export interface TextReplaceResult {
  text: string
  count: number
  cursor: number | null
  replacedRange: TextRange | null
  selection: TextRange | null
}

export interface HttpReplaceInput {
  text: string
  query: string
  replacement: string
  options: SearchOptions
  scope: HttpReplaceScope
  action: HttpReplaceAction
  selection: TextRange | null
  /** 连续单处替换的游标锚点（源文本偏移）；null 时由 activeStart 或首尾推导 */
  cursor?: number | null
  activeStart?: number | null
}

/** 在完整原始报文文本上匹配（正则/关键词、大小写、全词；跳过零宽匹配） */
export function findTextMatches(text: string, query: string, options: SearchOptions): TextReplaceMatch[] {
  const { regex, error } = buildSearchRegExp(query, options)
  if (error || !regex) return []
  const out: TextReplaceMatch[] = []
  for (const m of text.matchAll(regex)) {
    const start = m.index ?? 0
    const end = start + m[0].length
    if (end === start) continue
    out.push({ start, end, text: m[0] })
  }
  return out
}

/** 正则模式支持 $1..$99、$& 等模板；关键词模式按字面量替换 */
function replacementAt(fullText: string, query: string, m: TextReplaceMatch, replacement: string, options: SearchOptions): string {
  if (!options.regex) return replacement
  const built = buildSearchRegExp(query, options).regex
  if (!built) return replacement
  const anchored = new RegExp(`^(?:${built.source})$`, options.caseSensitive ? '' : 'i')
  return fullText.slice(m.start, m.end).replace(anchored, replacement)
}

function spliceTargets(
  text: string,
  targets: Array<{ match: TextReplaceMatch; replacement: string }>
): { text: string; lastRange: TextRange } {
  let out = ''
  let pos = 0
  let lastRange: TextRange = { start: 0, end: 0 }
  for (const { match, replacement } of targets) {
    out += text.slice(pos, match.start) + replacement
    pos = match.end
    const start = out.length - replacement.length
    lastRange = { start, end: start + replacement.length }
  }
  out += text.slice(pos)
  return { text: out, lastRange }
}

/**
 * 对完整报文执行一次替换计算（纯函数）：
 * - 选区模式严格只在 selection 范围内替换，选区外字节原样保留；
 * - next 替换游标处或其后的第一处并把游标推进到替换文本末尾；
 * - prev 替换游标之前的上一处并把游标移到替换文本起点；
 * - current 优先替换游标所在匹配，否则取其后第一处（环绕取首处）。
 */
export function computeHttpReplace(input: HttpReplaceInput): TextReplaceResult {
  const all = findTextMatches(input.text, input.query, input.options)
  const noop = (): TextReplaceResult => ({
    text: input.text,
    count: 0,
    cursor: input.cursor ?? null,
    replacedRange: null,
    selection: input.selection
  })

  if (input.scope === 'selection' && (!input.selection || input.selection.end <= input.selection.start)) return noop()
  const inScope = input.scope === 'selection'
    ? all.filter(m => m.start >= input.selection!.start && m.end <= input.selection!.end)
    : all
  if (inScope.length === 0) return noop()

  const makeTarget = (m: TextReplaceMatch) => ({
    match: m,
    replacement: replacementAt(input.text, input.query, m, input.replacement, input.options)
  })

  if (input.action === 'all') {
    const spliced = spliceTargets(input.text, inScope.map(makeTarget))
    const nextSelection = input.scope === 'selection'
      ? { start: input.selection!.start, end: input.selection!.end + (spliced.text.length - input.text.length) }
      : null
    return { text: spliced.text, count: inScope.length, cursor: nextSelection ? nextSelection.start : 0, replacedRange: spliced.lastRange, selection: nextSelection }
  }

  const anchor = input.cursor ?? (input.activeStart !== undefined && input.activeStart !== null ? input.activeStart : input.action === 'prev' ? input.text.length : 0)
  let target: TextReplaceMatch
  if (input.action === 'current') {
    target = inScope.find(m => m.start <= anchor && anchor <= m.end) ?? inScope.find(m => m.start >= anchor) ?? inScope[0]
  } else if (input.action === 'next') {
    target = inScope.find(m => m.start >= anchor) ?? inScope[0]
  } else {
    const before = inScope.filter(m => m.start < anchor)
    target = before[before.length - 1] ?? inScope[inScope.length - 1]
  }

  const t = makeTarget(target)
  const nextText = input.text.slice(0, target.start) + t.replacement + input.text.slice(target.end)
  const replacedRange: TextRange = { start: target.start, end: target.start + t.replacement.length }
  const nextSelection = input.scope === 'selection'
    ? { start: input.selection!.start, end: input.selection!.end + (nextText.length - input.text.length) }
    : null
  const nextCursor = input.action === 'next' ? replacedRange.end : replacedRange.start
  return { text: nextText, count: 1, cursor: nextCursor, replacedRange, selection: nextSelection }
}
