/**
 * Token 流 → 行模型：按换行切行，跨行 token 拆分到各行。
 * 行号列、软换行渲染与搜索定位共用此模型。
 */
import type { HighlightLine, HttpToken } from './httpTypes'

export function splitTokensToLines(content: string, tokens: HttpToken[]): HighlightLine[] {
  const lines: HighlightLine[] = []
  const rawLines = content.split('\n')

  // 每行的全局起始偏移
  const lineStarts: number[] = new Array(rawLines.length)
  let offset = 0
  for (let i = 0; i < rawLines.length; i++) {
    lineStarts[i] = offset
    offset += rawLines[i].length + 1
  }

  for (let i = 0; i < rawLines.length; i++) {
    lines.push({ lineNumber: i + 1, text: rawLines[i].replace(/\r$/, ''), tokens: [] })
  }

  for (const token of tokens) {
    let remaining = token
    while (remaining.text.length > 0) {
      const lineIdx = findLineIndex(lineStarts, remaining.start)
      const line = lines[lineIdx]
      const lineStart = lineStarts[lineIdx]
      const lineEnd = lineStart + rawLines[lineIdx].length
      const takeEnd = Math.min(remaining.end, lineEnd)
      const takeText = content.slice(remaining.start, takeEnd).replace(/\r$/, '')
      if (takeText.length > 0) {
        line.tokens.push({
          type: remaining.type,
          text: takeText,
          start: remaining.start - lineStart,
          end: remaining.start - lineStart + takeText.length
        })
      }
      if (takeEnd >= remaining.end) break
      // 跨行：剩余部分从下一行行首继续
      const nextStart = lineEnd + 1
      remaining = {
        type: remaining.type,
        text: content.slice(nextStart, remaining.end),
        start: nextStart,
        end: remaining.end
      }
    }
  }

  return lines
}

function findLineIndex(lineStarts: number[], offset: number): number {
  let lo = 0
  let hi = lineStarts.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (lineStarts[mid] <= offset) lo = mid
    else hi = mid - 1
  }
  return lo
}

/** 行模型 → 纯文本（供搜索引擎使用） */
export function linesToText(lines: HighlightLine[]): string {
  return lines.map(l => l.text).join('\n')
}

/** 全局偏移 → 行号/列（二分） */
export function offsetToPosition(lines: HighlightLine[], offset: number): { line: number; column: number } {
  let acc = 0
  for (const line of lines) {
    const len = line.text.length
    if (offset <= acc + len) {
      return { line: line.lineNumber, column: offset - acc }
    }
    acc += len + 1
  }
  const last = lines[lines.length - 1]
  return last ? { line: last.lineNumber, column: last.text.length } : { line: 1, column: 0 }
}
