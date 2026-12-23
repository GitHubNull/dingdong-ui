import type { CodeToken, TokenType } from './tokens'

const CSS_VALUE_KEYWORDS = new Set([
  'inherit', 'initial', 'unset', 'revert', 'none', 'auto', 'block', 'inline', 'flex', 'grid', 'absolute',
  'relative', 'fixed', 'sticky', 'transparent', 'currentColor', 'pointer', 'default', 'normal', 'bold',
  'italic', 'center', 'left', 'right', 'top', 'bottom', 'solid', 'dashed', 'dotted', 'hidden', 'visible'
])

function isIdentStart(ch: string): boolean {
  return /[-_A-Za-z]/.test(ch)
}

function isIdentPart(ch: string): boolean {
  return /[\w-]/.test(ch)
}

export function scanCss(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const n = code.length
  let i = 0
  let depth = 0
  let declStart = true
  const push = (start: number, end: number, type: TokenType): void => {
    if (end > start) tokens.push({ start, end, type })
  }

  while (i < n) {
    const c = code[i]
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
      i++
      continue
    }
    if (c === '/' && code[i + 1] === '*') {
      const start = i
      i += 2
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++
      i = Math.min(n, i + 2)
      push(start, i, 'comment')
      continue
    }
    if (c === '"' || c === "'") {
      const quote = c
      const start = i
      i++
      while (i < n) {
        if (code[i] === '\\') {
          i += 2
          continue
        }
        if (code[i] === quote) {
          i++
          break
        }
        if (code[i] === '\n') break
        i++
      }
      push(start, i, 'string')
      continue
    }
    if (c === '@') {
      const start = i
      i++
      while (i < n && /[\w-]/.test(code[i])) i++
      push(start, i, 'keyword')
      continue
    }
    if (c === '#' && /[0-9a-fA-F]/.test(code[i + 1] ?? '')) {
      const match = /^#[0-9a-fA-F]{3,8}\b/.exec(code.slice(i))
      if (match) {
        push(i, i + match[0].length, 'number')
        i += match[0].length
        continue
      }
      const start = i
      i++
      while (i < n && isIdentPart(code[i])) i++
      push(start, i, 'selector')
      continue
    }
    if ((c >= '0' && c <= '9') || (c === '.' && code[i + 1] >= '0' && code[i + 1] <= '9')) {
      const match = /^(?:\d*\.?\d+)(?:%|[a-zA-Z]+)?/.exec(code.slice(i))
      if (match) {
        push(i, i + match[0].length, 'number')
        i += match[0].length
        continue
      }
    }
    if (c === '!') {
      const match = /^!\s*important\b/.exec(code.slice(i))
      if (match) {
        push(i, i + match[0].length, 'keyword')
        i += match[0].length
        continue
      }
    }
    if (isIdentStart(c) && !(c === '-' && code[i + 1] === '-')) {
      const start = i
      i++
      while (i < n && isIdentPart(code[i])) i++
      const word = code.slice(start, i)
      let j = i
      while (j < n && /[ \t]/.test(code[j])) j++
      if (code[j] === '(') {
        push(start, i, 'function')
        declStart = false
      } else if (depth > 0 && declStart && code[j] === ':') {
        push(start, i, 'property')
        declStart = false
      } else if (depth === 0) {
        push(start, i, 'selector')
      } else if (CSS_VALUE_KEYWORDS.has(word)) {
        push(start, i, 'keyword')
      }
      continue
    }
    if (c === '-' && code[i + 1] === '-') {
      const start = i
      i += 2
      while (i < n && isIdentPart(code[i])) i++
      push(start, i, 'property')
      declStart = false
      continue
    }
    if (c === '{') {
      depth++
      declStart = true
      push(i, i + 1, 'punctuation')
      i++
      continue
    }
    if (c === '}') {
      depth = Math.max(0, depth - 1)
      declStart = depth === 0
      push(i, i + 1, 'punctuation')
      i++
      continue
    }
    if (c === ';') {
      declStart = true
      push(i, i + 1, 'punctuation')
      i++
      continue
    }
    if ('(),:'.includes(c)) {
      push(i, i + 1, 'punctuation')
      i++
      continue
    }
    if (c === '.' && depth === 0) {
      push(i, i + 1, 'selector')
      i++
      continue
    }
    i++
  }
  return tokens
}
