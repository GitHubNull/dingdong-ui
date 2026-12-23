import { scanCss } from './highlightCss'
import { scanJavaScript } from './highlightJs'
import type { CodeToken, TokenType } from './tokens'

function shiftTokens(tokens: CodeToken[], offset: number): CodeToken[] {
  return tokens.map(token => ({ start: token.start + offset, end: token.end + offset, type: token.type }))
}

export function scanMarkup(code: string, language: 'html' | 'xml' | 'vue'): CodeToken[] {
  const tokens: CodeToken[] = []
  const n = code.length
  let i = 0
  const push = (start: number, end: number, type: TokenType): void => {
    if (end > start) tokens.push({ start, end, type })
  }
  const embedEnabled = language === 'html' || language === 'vue'
  const interpolationEnabled = language === 'vue' || language === 'html'

  while (i < n) {
    if (code.startsWith('<!--', i)) {
      const start = i
      const end = code.indexOf('-->', i + 4)
      i = end === -1 ? n : end + 3
      push(start, i, 'comment')
      continue
    }
    if (code.startsWith('<![CDATA[', i)) {
      const start = i
      const end = code.indexOf(']]>', i + 9)
      i = end === -1 ? n : end + 3
      push(start, i, 'meta')
      continue
    }
    if (code.startsWith('<!', i) || code.startsWith('<?', i)) {
      const start = i
      const close = code.startsWith('<?', i) ? '?>' : '>'
      const end = code.indexOf(close, i + 2)
      i = end === -1 ? n : end + close.length
      push(start, i, 'meta')
      continue
    }
    if (interpolationEnabled && code.startsWith('{{', i)) {
      const start = i
      const end = code.indexOf('}}', i + 2)
      i = end === -1 ? n : end + 2
      push(start, i, 'meta')
      continue
    }
    if (code[i] === '<' && /[A-Za-z/]/.test(code[i + 1] ?? '')) {
      i++
      let closing = false
      if (code[i] === '/') {
        closing = true
        push(i - 1, i + 1, 'punctuation')
        i++
      } else {
        push(i - 1, i, 'punctuation')
      }
      const nameStart = i
      while (i < n && /[\w:.-]/.test(code[i])) i++
      const tagName = code.slice(nameStart, i).toLowerCase()
      push(nameStart, i, 'tag')
      let selfClosing = false
      let afterEquals = false
      while (i < n) {
        const c = code[i]
        if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
          i++
          continue
        }
        if (c === '>') {
          push(i, i + 1, 'punctuation')
          i++
          break
        }
        if (c === '/' && code[i + 1] === '>') {
          push(i, i + 2, 'punctuation')
          i += 2
          selfClosing = true
          break
        }
        if (c === '=') {
          push(i, i + 1, 'operator')
          afterEquals = true
          i++
          continue
        }
        if (c === '"' || c === "'") {
          const quote = c
          const start = i
          i++
          while (i < n) {
            if (code[i] === quote) {
              i++
              break
            }
            i++
          }
          push(start, i, 'string')
          afterEquals = false
          continue
        }
        if (/[^\s=/>]/.test(c)) {
          const start = i
          while (i < n && /[^\s=/>]/.test(code[i])) i++
          if (afterEquals) {
            push(start, i, 'string')
            afterEquals = false
          } else {
            push(start, i, 'attr')
          }
          continue
        }
        i++
      }
      if (embedEnabled && !closing && !selfClosing && (tagName === 'script' || tagName === 'style')) {
        const lower = code.toLowerCase()
        const closeIndex = lower.indexOf(`</${tagName}`, i)
        const contentEnd = closeIndex === -1 ? n : closeIndex
        const inner = code.slice(i, contentEnd)
        const innerTokens = tagName === 'script' ? scanJavaScript(inner) : scanCss(inner)
        tokens.push(...shiftTokens(innerTokens, i))
        i = contentEnd
      }
      continue
    }
    i++
  }
  return tokens
}
