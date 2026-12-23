import type { CodeToken } from './tokens'

export function scanJson(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const n = code.length
  let i = 0
  while (i < n) {
    const c = code[i]
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
      i++
      continue
    }
    if (c === '"') {
      const start = i
      i++
      while (i < n) {
        if (code[i] === '\\') {
          i += 2
          continue
        }
        if (code[i] === '"') {
          i++
          break
        }
        i++
      }
      let j = i
      while (j < n && /[ \t]/.test(code[j])) j++
      tokens.push({ start, end: i, type: code[j] === ':' ? 'property' : 'string' })
      continue
    }
    if ((c >= '0' && c <= '9') || c === '-') {
      const match = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(code.slice(i))
      if (match) {
        tokens.push({ start: i, end: i + match[0].length, type: 'number' })
        i += match[0].length
        continue
      }
    }
    if (/[A-Za-z_]/.test(c)) {
      const start = i
      while (i < n && /[\w]/.test(code[i])) i++
      const word = code.slice(start, i)
      if (word === 'true' || word === 'false' || word === 'null') {
        tokens.push({ start, end: i, type: 'boolean' })
      }
      continue
    }
    if ('{}[],:'.includes(c)) {
      tokens.push({ start: i, end: i + 1, type: 'punctuation' })
    }
    i++
  }
  return tokens
}
