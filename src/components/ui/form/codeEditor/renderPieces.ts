import type { CodeToken } from './tokens'
import type { LineMatchSegment } from './search'
import type { LineHighlightSegment } from './highlightRanges'

export interface RenderPiece {
  text: string
  className: string
  backgroundColor?: string
}

function pushPiece(pieces: RenderPiece[], text: string, className: string, backgroundColor?: string): void {
  if (!text) return
  const last = pieces[pieces.length - 1]
  if (last && last.className === className && last.backgroundColor === backgroundColor) last.text += text
  else pieces.push(backgroundColor ? { text, className, backgroundColor } : { text, className })
}

function visualColumns(line: string, tabSize: number): number[] {
  const columns = new Array<number>(line.length + 1)
  let column = 0
  for (let i = 0; i < line.length; i++) {
    columns[i] = column
    if (line[i] === '\t') column += tabSize - (column % tabSize)
    else column += 1
  }
  columns[line.length] = column
  return columns
}

export function buildLinePieces(
  line: string,
  tokens: CodeToken[],
  matches: LineMatchSegment[],
  showInvisible: boolean,
  tabSize: number,
  highlights: LineHighlightSegment[] = []
): RenderPiece[] {
  if (!line.length) return []
  const boundaries = new Set<number>([0, line.length])
  for (const token of tokens) {
    boundaries.add(Math.max(0, Math.min(line.length, token.start)))
    boundaries.add(Math.max(0, Math.min(line.length, token.end)))
  }
  for (const match of matches) {
    boundaries.add(Math.max(0, Math.min(line.length, match.start)))
    boundaries.add(Math.max(0, Math.min(line.length, match.end)))
  }
  for (const highlight of highlights) {
    boundaries.add(Math.max(0, Math.min(line.length, highlight.start)))
    boundaries.add(Math.max(0, Math.min(line.length, highlight.end)))
  }
  const sorted = Array.from(boundaries).sort((a, b) => a - b)
  const columns = showInvisible ? visualColumns(line, tabSize) : null
  const pieces: RenderPiece[] = []
  let tokenIndex = 0
  let matchIndex = 0
  let highlightIndex = 0
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i]
    const end = sorted[i + 1]
    if (end <= start) continue
    while (tokenIndex < tokens.length && tokens[tokenIndex].end <= start) tokenIndex++
    while (matchIndex < matches.length && matches[matchIndex].end <= start) matchIndex++
    while (highlightIndex < highlights.length && highlights[highlightIndex].end <= start) highlightIndex++
    const token = tokens[tokenIndex]
    const match = matches[matchIndex]
    const highlight = highlights[highlightIndex]
    const hasToken = !!token && token.start <= start && token.end >= end
    const hasMatch = !!match && match.start <= start && match.end >= end
    const hasHighlight = !!highlight && highlight.start <= start && highlight.end >= end
    let className = ''
    if (hasToken) className += `gce-hl__tok--${token.type}`
    if (hasMatch) className += `${className ? ' ' : ''}gce-hl__mark${match.active ? ' gce-hl__mark--active' : ''}`
    if (hasHighlight) className += `${className ? ' ' : ''}gce-hl__hl`
    const backgroundColor = hasHighlight ? highlight.color : undefined
    const raw = line.slice(start, end)
    if (!showInvisible || !columns) {
      pushPiece(pieces, raw, className, backgroundColor)
      continue
    }
    let column = columns[start]
    let buffer = ''
    const flush = (): void => {
      pushPiece(pieces, buffer, className, backgroundColor)
      buffer = ''
    }
    for (const ch of raw) {
      if (ch === ' ') {
        flush()
        pushPiece(pieces, '·', `${className ? className + ' ' : ''}gce-hl__invisible`, backgroundColor)
        column += 1
      } else if (ch === '\t') {
        const stop = column + tabSize - (column % tabSize)
        const marker = '→' + ' '.repeat(Math.max(0, stop - column - 1))
        flush()
        pushPiece(pieces, marker, `${className ? className + ' ' : ''}gce-hl__invisible`, backgroundColor)
        column = stop
      } else {
        buffer += ch
        column += 1
      }
    }
    flush()
  }
  return pieces
}
