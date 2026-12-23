import type { CodeToken, TokenType } from './tokens'

const PY_KEYWORDS = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else',
  'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
  'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield', 'match', 'case'
])

const PY_CONSTANTS = new Set(['True', 'False', 'None'])

const NUMBER_RE = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?j?)/

export function scanPython(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const n = code.length
  let i = 0
  let lastWord = ''
  const push = (start: number, end: number, type: TokenType): void => {
    if (end > start) tokens.push({ start, end, type })
  }

  const scanString = (start: number, quoteIndex: number): number => {
    const quote = code[quoteIndex]
    const triple = code[quoteIndex + 1] === quote && code[quoteIndex + 2] === quote
    let j = quoteIndex + (triple ? 3 : 1)
    while (j < n) {
      const ch = code[j]
      if (ch === '\\') {
        j += 2
        continue
      }
      if (triple) {
        if (ch === quote && code[j + 1] === quote && code[j + 2] === quote) {
          j += 3
          break
        }
      } else {
        if (ch === quote) {
          j++
          break
        }
        if (ch === '\n') break
      }
      j++
    }
    push(start, Math.min(j, n), 'string')
    return Math.min(j, n)
  }

  while (i < n) {
    const c = code[i]
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
      i++
      continue
    }
    if (c === '#') {
      const start = i
      while (i < n && code[i] !== '\n') i++
      push(start, i, 'comment')
      continue
    }
    if (c === "'" || c === '"') {
      i = scanString(i, i)
      lastWord = ''
      continue
    }
    if (c === '@') {
      const start = i
      i++
      while (i < n && /[\w.]/.test(code[i])) i++
      push(start, i, 'meta')
      lastWord = ''
      continue
    }
    const prefixed = /^([rRbBuUfF]{1,2})("""|'''|"|')/.exec(code.slice(i, i + 6))
    if (prefixed) {
      i = scanString(i, i + prefixed[1].length)
      lastWord = ''
      continue
    }
    if ((c >= '0' && c <= '9') || (c === '.' && code[i + 1] >= '0' && code[i + 1] <= '9')) {
      const match = NUMBER_RE.exec(code.slice(i))
      if (match) {
        push(i, i + match[0].length, 'number')
        i += match[0].length
        lastWord = ''
        continue
      }
    }
    if (/[A-Za-z_]/.test(c)) {
      const start = i
      i++
      while (i < n && /[\w]/.test(code[i])) i++
      const word = code.slice(start, i)
      let j = i
      while (j < n && /[ \t]/.test(code[j])) j++
      if (PY_CONSTANTS.has(word)) push(start, i, 'boolean')
      else if (PY_KEYWORDS.has(word)) push(start, i, 'keyword')
      else if (code[j] === '(' || lastWord === 'def' || lastWord === 'class') push(start, i, 'function')
      lastWord = PY_KEYWORDS.has(word) ? word : ''
      continue
    }
    if ('(){}[],;:.'.includes(c)) {
      push(i, i + 1, 'punctuation')
      lastWord = ''
      i++
      continue
    }
    if ('+-*/%=!?&|^~<>'.includes(c)) {
      push(i, i + 1, 'operator')
      lastWord = ''
      i++
      continue
    }
    lastWord = ''
    i++
  }
  return tokens
}
