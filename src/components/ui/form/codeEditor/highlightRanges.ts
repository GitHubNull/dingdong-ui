import type { CodeEditorHighlightRange } from '../../types/form'

export const DEFAULT_HIGHLIGHT_COLOR = 'var(--gce-hl-yellow)'

export interface HighlightColorPreset {
  key: string
  value: string
}

export const HIGHLIGHT_COLORS: HighlightColorPreset[] = [
  { key: 'yellow', value: 'var(--gce-hl-yellow)' },
  { key: 'green', value: 'var(--gce-hl-green)' },
  { key: 'blue', value: 'var(--gce-hl-blue)' },
  { key: 'violet', value: 'var(--gce-hl-violet)' },
  { key: 'pink', value: 'var(--gce-hl-pink)' },
  { key: 'red', value: 'var(--gce-hl-red)' }
]

export interface LineHighlightSegment {
  start: number
  end: number
  color: string
}

interface SanitizedRange {
  start: number
  end: number
  color: string
}

function sanitizeRanges(ranges: CodeEditorHighlightRange[], textLength: number): SanitizedRange[] {
  const valid = ranges
    .map(range => ({
      start: Math.max(0, Math.min(textLength, Math.floor(range.start))),
      end: Math.max(0, Math.min(textLength, Math.floor(range.end))),
      color: range.color || DEFAULT_HIGHLIGHT_COLOR
    }))
    .filter(range => range.end > range.start)
    .sort((a, b) => a.start - b.start || a.end - b.end)
  const result: SanitizedRange[] = []
  for (const range of valid) {
    const previous = result[result.length - 1]
    if (previous && range.start < previous.end) {
      if (range.end <= previous.end) continue
      result.push({ start: previous.end, end: range.end, color: range.color })
    } else {
      result.push(range)
    }
  }
  return result
}

export function mapHighlightsToLines(
  text: string,
  ranges: CodeEditorHighlightRange[]
): LineHighlightSegment[][] {
  const lineStarts: number[] = [0]
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') lineStarts.push(i + 1)
  }
  const result: LineHighlightSegment[][] = lineStarts.map(() => [])
  const sanitized = sanitizeRanges(ranges, text.length)
  if (!sanitized.length) return result
  const findLine = (offset: number): number => {
    let low = 0
    let high = lineStarts.length - 1
    while (low < high) {
      const mid = Math.floor((low + high + 1) / 2)
      if (lineStarts[mid] <= offset) low = mid
      else high = mid - 1
    }
    return low
  }
  for (const range of sanitized) {
    let offset = range.start
    while (offset < range.end) {
      const lineIndex = findLine(offset)
      const lineEnd = (lineStarts[lineIndex + 1] ?? text.length + 1) - 1
      const segmentEnd = Math.min(range.end, lineEnd)
      const start = offset - lineStarts[lineIndex]
      const end = segmentEnd - lineStarts[lineIndex]
      if (end > start) result[lineIndex].push({ start, end, color: range.color })
      offset = segmentEnd + 1
    }
  }
  return result
}

export function adjustHighlightRanges(
  ranges: CodeEditorHighlightRange[],
  previousText: string,
  nextText: string
): CodeEditorHighlightRange[] {
  if (!ranges.length) return []
  if (previousText === nextText) return ranges.map(range => ({ ...range }))
  const minLength = Math.min(previousText.length, nextText.length)
  let prefix = 0
  while (prefix < minLength && previousText.charCodeAt(prefix) === nextText.charCodeAt(prefix)) prefix++
  let suffix = 0
  while (
    suffix < minLength - prefix &&
    previousText.charCodeAt(previousText.length - 1 - suffix) === nextText.charCodeAt(nextText.length - 1 - suffix)
  ) {
    suffix++
  }
  const oldStart = prefix
  const oldEnd = previousText.length - suffix
  const newEnd = nextText.length - suffix
  const delta = nextText.length - previousText.length
  const insertionOnly = oldStart === oldEnd
  const adjusted: CodeEditorHighlightRange[] = []
  for (const range of ranges) {
    let start = range.start
    let end = range.end
    if (end <= oldStart) {
      // 改动在其后，保持不变
    } else if (start >= oldEnd) {
      start += delta
      end += delta
    } else if (insertionOnly) {
      end += delta
    } else if (start <= oldStart && end >= oldEnd) {
      end += delta
    } else if (start < oldStart && end < oldEnd) {
      end = oldStart
    } else if (start > oldStart && start < oldEnd && end >= oldEnd) {
      start = newEnd
      end += delta
    } else {
      continue
    }
    start = Math.max(0, Math.min(nextText.length, start))
    end = Math.max(0, Math.min(nextText.length, end))
    if (end > start) {
      adjusted.push(range.color ? { start, end, color: range.color } : { start, end })
    }
  }
  return adjusted
}
