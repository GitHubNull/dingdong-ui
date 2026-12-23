export interface SearchQueryOptions {
  query: string
  caseSensitive: boolean
  wholeWord: boolean
  regex: boolean
  scopeStart?: number
  scopeEnd?: number
}

export interface SearchMatch {
  start: number
  end: number
}

export interface SearchResult {
  matches: SearchMatch[]
  error: string
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function scopeOf(text: string, options: Pick<SearchQueryOptions, 'scopeStart' | 'scopeEnd'>): { start: number; end: number } {
  const start = Math.max(0, Math.min(text.length, options.scopeStart ?? 0))
  const end = Math.max(start, Math.min(text.length, options.scopeEnd ?? text.length))
  return { start, end }
}

function buildRegex(options: SearchQueryOptions, global: boolean): { regex: RegExp | null; error: string } {
  if (!options.query) return { regex: null, error: '' }
  let source = options.regex ? options.query : escapeRegExp(options.query)
  if (options.wholeWord) source = `\\b(?:${source})\\b`
  try {
    return {
      regex: new RegExp(source, `${global ? 'g' : ''}${options.caseSensitive ? '' : 'i'}`),
      error: ''
    }
  } catch {
    return { regex: null, error: 'invalid-regex' }
  }
}

export function findMatches(text: string, options: SearchQueryOptions): SearchResult {
  const { regex, error } = buildRegex(options, true)
  if (!regex) return { matches: [], error }
  const scope = scopeOf(text, options)
  if (scope.start >= scope.end) return { matches: [], error: '' }
  const slice = text.slice(scope.start, scope.end)
  const matches: SearchMatch[] = []
  regex.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(slice))) {
    if (match[0].length === 0) {
      if (regex.lastIndex >= slice.length) break
      regex.lastIndex++
      continue
    }
    matches.push({ start: scope.start + match.index, end: scope.start + match.index + match[0].length })
  }
  return { matches, error: '' }
}

function getCapturesAt(text: string, match: SearchMatch, options: SearchQueryOptions): RegExpExecArray | null {
  const { regex } = buildRegex(options, true)
  if (!regex) return null
  const scope = scopeOf(text, options)
  const slice = text.slice(scope.start, scope.end)
  regex.lastIndex = 0
  let found: RegExpExecArray | null
  while ((found = regex.exec(slice))) {
    if (found[0].length === 0) {
      if (regex.lastIndex >= slice.length) break
      regex.lastIndex++
      continue
    }
    const start = scope.start + found.index
    if (start === match.start) return found
    if (start > match.start) break
  }
  return null
}

export function replacementForMatch(text: string, match: SearchMatch, replacement: string, options: SearchQueryOptions): string {
  if (!options.regex) return replacement
  const captures = getCapturesAt(text, match, options)
  if (!captures) return replacement
  return replacement.replace(/\$(\$|&|<([^>]+)>|\d{1,2})/g, (whole, token: string, groupName?: string) => {
    if (token === '$') return '$'
    if (token === '&') return captures[0]
    if (groupName !== undefined) return captures.groups?.[groupName] ?? whole
    const index = Number(token)
    if (index > 0 && index < captures.length) return captures[index] ?? ''
    return whole
  })
}

export function replaceMatches(text: string, matches: SearchMatch[], replacement: string, options: SearchQueryOptions): string {
  if (!matches.length) return text
  let result = ''
  let cursor = 0
  for (const match of matches) {
    result += text.slice(cursor, match.start)
    result += replacementForMatch(text, match, replacement, options)
    cursor = match.end
  }
  return result + text.slice(cursor)
}

export interface LineMatchSegment {
  start: number
  end: number
  active: boolean
}

export function mapMatchesToLines(text: string, matches: SearchMatch[], currentIndex: number): LineMatchSegment[][] {
  const lineStarts: number[] = [0]
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') lineStarts.push(i + 1)
  }
  const result: LineMatchSegment[][] = lineStarts.map(() => [])
  const findLineIndex = (offset: number): number => {
    let low = 0
    let high = lineStarts.length - 1
    while (low < high) {
      const mid = Math.floor((low + high + 1) / 2)
      if (lineStarts[mid] <= offset) low = mid
      else high = mid - 1
    }
    return low
  }
  matches.forEach((match, matchIndex) => {
    let offset = match.start
    while (offset < match.end) {
      const lineIndex = findLineIndex(offset)
      const lineEnd = (lineStarts[lineIndex + 1] ?? text.length + 1) - 1
      const segmentEnd = Math.min(match.end, lineEnd)
      const start = offset - lineStarts[lineIndex]
      const end = segmentEnd - lineStarts[lineIndex]
      if (end > start) {
        result[lineIndex].push({ start, end, active: matchIndex === currentIndex })
      }
      offset = segmentEnd + 1
    }
  })
  return result
}
