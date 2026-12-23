import { scanCss } from './highlightCss'
import { scanGo } from './highlightGo'
import { scanHttp } from './highlightHttp'
import { scanJavaScript } from './highlightJs'
import { scanJson } from './highlightJson'
import { scanMarkup } from './highlightMarkup'
import { scanPython } from './highlightPython'
import { normalizeLanguage, type CodeToken } from './tokens'

export type { CodeToken, TokenType } from './tokens'
export { normalizeLanguage } from './tokens'

export function tokenizeFlat(code: string, language: string): CodeToken[] {
  switch (normalizeLanguage(language)) {
    case 'js':
      return scanJavaScript(code)
    case 'go':
      return scanGo(code)
    case 'python':
      return scanPython(code)
    case 'json':
      return scanJson(code)
    case 'http':
      return scanHttp(code)
    case 'css':
      return scanCss(code)
    case 'html':
      return scanMarkup(code, 'html')
    case 'vue':
      return scanMarkup(code, 'vue')
    case 'xml':
      return scanMarkup(code, 'xml')
    default:
      return []
  }
}

export function tokensToLines(code: string, tokens: CodeToken[]): CodeToken[][] {
  const lines = code.split('\n')
  const result: CodeToken[][] = lines.map(() => [])
  let lineStart = 0
  let tokenIndex = 0
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const lineLength = lines[lineIndex].length
    const lineEnd = lineStart + lineLength
    while (tokenIndex < tokens.length && tokens[tokenIndex].end <= lineStart) tokenIndex++
    let ti = tokenIndex
    while (ti < tokens.length && tokens[ti].start < lineEnd) {
      const token = tokens[ti]
      const start = Math.max(token.start, lineStart) - lineStart
      const end = Math.min(token.end, lineEnd) - lineStart
      if (end > start) result[lineIndex].push({ start, end, type: token.type })
      if (token.end <= lineEnd) ti++
      else break
    }
    lineStart = lineEnd + 1
  }
  return result
}

export function tokenize(code: string, language: string): CodeToken[][] {
  return tokensToLines(code, tokenizeFlat(code, language))
}
