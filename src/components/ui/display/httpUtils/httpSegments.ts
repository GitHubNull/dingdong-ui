/**
 * 行内渲染段合并：把 token 高亮区间与搜索匹配区间切分为不重叠的渲染段。
 */
import type { HighlightLine, HttpTokenType } from './httpTypes'

export interface RenderSegment {
  text: string
  tokenType: HttpTokenType | null
  match: boolean
  activeMatch: boolean
}

export interface LineMatchRange {
  /** 行内相对偏移 */
  start: number
  end: number
  active: boolean
}

export function segmentsForLine(line: HighlightLine, matches: LineMatchRange[]): RenderSegment[] {
  const text = line.text
  if (text.length === 0) {
    return matches.length > 0 ? [] : [{ text: '', tokenType: null, match: false, activeMatch: false }]
  }

  const boundaries = new Set<number>([0, text.length])
  for (const t of line.tokens) {
    boundaries.add(Math.max(0, t.start))
    boundaries.add(Math.min(text.length, t.end))
  }
  for (const m of matches) {
    boundaries.add(Math.max(0, m.start))
    boundaries.add(Math.min(text.length, m.end))
  }
  const points = Array.from(boundaries).sort((a, b) => a - b)

  const segments: RenderSegment[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i]
    const end = points[i + 1]
    if (end <= start) continue
    const token = line.tokens.find(t => start >= t.start && end <= t.end) ?? null
    const match = matches.find(m => start >= m.start && end <= m.end) ?? null
    segments.push({
      text: text.slice(start, end),
      tokenType: token?.type ?? null,
      match: match !== null,
      activeMatch: match?.active ?? false
    })
  }
  return segments
}
