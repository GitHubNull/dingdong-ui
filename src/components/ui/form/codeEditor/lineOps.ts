export interface LineOperationResult {
  value: string
  selectionStart: number
  selectionEnd: number
}

interface LinePosition {
  line: number
  col: number
}

function positionAt(text: string, offset: number): LinePosition {
  const clamped = Math.max(0, Math.min(text.length, offset))
  const before = text.slice(0, clamped)
  const lineStart = before.lastIndexOf('\n') + 1
  return { line: before.split('\n').length - 1, col: clamped - lineStart }
}

function lineStartOffsets(lines: string[]): number[] {
  const offsets: number[] = []
  let offset = 0
  for (const line of lines) {
    offsets.push(offset)
    offset += line.length + 1
  }
  return offsets
}

function lineRange(value: string, start: number, end: number) {
  const lines = value.split('\n')
  const startPos = positionAt(value, start)
  const endPos = positionAt(value, end)
  let last = endPos.line
  let excludedTrailing = false
  if (end > start && endPos.col === 0 && endPos.line > startPos.line) {
    last = endPos.line - 1
    excludedTrailing = true
  }
  return { lines, startPos, endPos, first: startPos.line, last, excludedTrailing }
}

function clampOffset(value: string, offset: number): number {
  return Math.max(0, Math.min(value.length, offset))
}

export function moveLines(value: string, selectionStart: number, selectionEnd: number, direction: -1 | 1): LineOperationResult | null {
  const start = clampOffset(value, Math.min(selectionStart, selectionEnd))
  const end = clampOffset(value, Math.max(selectionStart, selectionEnd))
  const { lines, startPos, endPos, first, last, excludedTrailing } = lineRange(value, start, end)
  if (direction < 0 && first === 0) return null
  if (direction > 0 && last >= lines.length - 1) return null
  const block = lines.slice(first, last + 1)
  let nextLines: string[]
  if (direction < 0) {
    const previous = lines[first - 1]
    nextLines = [...lines.slice(0, first - 1), ...block, previous, ...lines.slice(last + 1)]
  } else {
    const following = lines[last + 1]
    nextLines = [...lines.slice(0, first), following, ...block, ...lines.slice(last + 2)]
  }
  const nextValue = nextLines.join('\n')
  const starts = lineStartOffsets(nextLines)
  const toOffset = (line: number, col: number): number => {
    const index = Math.max(0, Math.min(nextLines.length - 1, line))
    const lineText = nextLines[index] ?? ''
    return (starts[index] ?? 0) + Math.min(col, lineText.length)
  }
  const mapLine = (line: number): number => {
    if (line >= first && line <= last) return line + direction
    if (direction < 0 && line === first - 1) return last
    if (direction > 0 && line === last + 1) return first
    return line
  }
  const mappedStartLine = mapLine(startPos.line)
  if (start === end) {
    const caret = toOffset(mappedStartLine, startPos.col)
    return { value: nextValue, selectionStart: caret, selectionEnd: caret }
  }
  if (excludedTrailing) {
    const newStart = toOffset(mappedStartLine, startPos.col)
    const nextEndLine = last + direction + 1
    const newEnd = nextEndLine >= nextLines.length ? nextValue.length : starts[nextEndLine]
    return { value: nextValue, selectionStart: newStart, selectionEnd: Math.max(newStart, newEnd) }
  }
  const newStart = toOffset(mappedStartLine, startPos.col)
  const newEnd = toOffset(mapLine(endPos.line), endPos.col)
  return { value: nextValue, selectionStart: Math.min(newStart, newEnd), selectionEnd: Math.max(newStart, newEnd) }
}

export function deleteLines(value: string, selectionStart: number, selectionEnd: number): LineOperationResult | null {
  if (!value) return null
  const start = clampOffset(value, Math.min(selectionStart, selectionEnd))
  const end = clampOffset(value, Math.max(selectionStart, selectionEnd))
  const { lines, first, last } = lineRange(value, start, end)
  const nextValue = [...lines.slice(0, first), ...lines.slice(last + 1)].join('\n')
  const nextLines = nextValue.split('\n')
  const starts = lineStartOffsets(nextLines)
  const caretLine = Math.min(first, nextLines.length - 1)
  const caret = Math.max(0, Math.min(nextValue.length, starts[caretLine] ?? 0))
  return { value: nextValue, selectionStart: caret, selectionEnd: caret }
}
