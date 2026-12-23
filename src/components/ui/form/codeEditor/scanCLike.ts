import type { CodeToken, TokenType } from './tokens'

export interface CLikeOptions {
  keywords: Set<string>
  constants: Set<string>
  regexLiterals?: boolean
  singleQuoteStrings?: boolean
  backtickStrings?: boolean
  backtickEscapes?: boolean
}

const OPERATOR_CHARS = '+-*/%=!?&|^~<>'
const PUNCTUATION_CHARS = '(){}[],;:.'
const REGEX_PREFIXES = new Set(['', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '<', '>'])

function isIdentStart(ch: string): boolean {
  return /[A-Za-z_$]/.test(ch)
}

function isIdentPart(ch: string): boolean {
  return /[\w$]/.test(ch)
}

function isDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9'
}

const NUMBER_RE = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?)/

export function scanCLike(code: string, opts: CLikeOptions): CodeToken[] {
  const tokens: CodeToken[] = []
  const n = code.length
  let i = 0
  let lastChar = ''
  let lastWord = ''

  const push = (start: number, end: number, type: TokenType): void => {
    if (end > start) tokens.push({ start, end, type })
  }

  while (i < n) {
    const c = code[i]
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
      i++
      continue
    }
    if (c === '/' && code[i + 1] === '/') {
      const start = i
      while (i < n && code[i] !== '\n') i++
      push(start, i, 'comment')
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
    if (opts.regexLiterals && c === '/' && REGEX_PREFIXES.has(lastChar)) {
      let j = i + 1
      let inClass = false
      let closed = false
      while (j < n) {
        const ch = code[j]
        if (ch === '\\') {
          j += 2
          continue
        }
        if (ch === '\n') break
        if (ch === '[') inClass = true
        else if (ch === ']') inClass = false
        else if (ch === '/' && !inClass) {
          j++
          closed = true
          break
        }
        j++
      }
      if (closed) {
        while (j < n && /[a-z]/i.test(code[j])) j++
        push(i, j, 'regexp')
        i = j
        lastChar = 'a'
        continue
      }
    }
    if (c === '"' || (opts.singleQuoteStrings && c === "'")) {
      const quote = c
      const start = i
      i++
      while (i < n) {
        const ch = code[i]
        if (ch === '\\') {
          i += 2
          continue
        }
        if (ch === quote) {
          i++
          break
        }
        if (ch === '\n') break
        i++
      }
      push(start, i, 'string')
      lastChar = 'a'
      continue
    }
    if (opts.backtickStrings && c === '`') {
      const start = i
      i++
      const escapes = opts.backtickEscapes !== false
      while (i < n) {
        const ch = code[i]
        if (escapes && ch === '\\') {
          i += 2
          continue
        }
        if (ch === '`') {
          i++
          break
        }
        i++
      }
      push(start, i, 'string')
      lastChar = 'a'
      continue
    }
    if (isDigit(c) || (c === '.' && isDigit(code[i + 1] ?? ''))) {
      const match = NUMBER_RE.exec(code.slice(i))
      if (match) {
        push(i, i + match[0].length, 'number')
        i += match[0].length
        lastChar = '0'
        continue
      }
    }
    if (isIdentStart(c)) {
      const start = i
      i++
      while (i < n && isIdentPart(code[i])) i++
      const word = code.slice(start, i)
      let j = i
      while (j < n && /[ \t]/.test(code[j])) j++
      const followedByParen = code[j] === '('
      if (opts.constants.has(word)) {
        push(start, i, 'boolean')
      } else if (opts.keywords.has(word)) {
        push(start, i, 'keyword')
      } else if (followedByParen) {
        push(start, i, 'function')
      } else if (lastChar === '.') {
        push(start, i, 'property')
      } else if (lastWord === 'def' || lastWord === 'func' || lastWord === 'function') {
        push(start, i, 'function')
      }
      lastWord = opts.keywords.has(word) ? word : ''
      lastChar = word[word.length - 1] || 'a'
      continue
    }
    if (PUNCTUATION_CHARS.includes(c)) {
      push(i, i + 1, 'punctuation')
      lastChar = c
      lastWord = ''
      i++
      continue
    }
    if (OPERATOR_CHARS.includes(c)) {
      push(i, i + 1, 'operator')
      lastChar = c
      lastWord = ''
      i++
      continue
    }
    lastChar = c
    lastWord = ''
    i++
  }
  return tokens
}
