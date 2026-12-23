import { scanCss } from './highlightCss'
import { scanJavaScript } from './highlightJs'
import { scanJson } from './highlightJson'
import { scanMarkup } from './highlightMarkup'
import type { CodeToken, TokenType } from './tokens'

interface LineInfo {
  text: string
  start: number
}

function splitLines(code: string): LineInfo[] {
  const lines: LineInfo[] = []
  let start = 0
  for (const text of code.split('\n')) {
    lines.push({ text, start })
    start += text.length + 1
  }
  return lines
}

function shift(tokens: CodeToken[], offset: number): CodeToken[] {
  return tokens.map(token => ({ start: token.start + offset, end: token.end + offset, type: token.type }))
}

function scanHttpFirstLine(tokens: CodeToken[], line: LineInfo): boolean {
  const text = line.text
  const request = /^([A-Z]+)(\s+)(\S+)(\s+)(HTTP\/[\d.]+)(\s*)$/.exec(text)
  if (request) {
    const push = (group: number, type: TokenType): void => {
      let index = 0
      for (let g = 1; g < group; g++) index += request[g].length
      tokens.push({ start: line.start + index, end: line.start + index + request[group].length, type })
    }
    push(1, 'keyword')
    push(3, 'string')
    push(5, 'meta')
    return true
  }
  const response = /^(HTTP\/[\d.]+)(\s+)(\d{3})(?:(\s+)(.*?))?(\s*)$/.exec(text)
  if (response) {
    const push = (group: number, type: TokenType): void => {
      if (!response[group]) return
      let index = 0
      for (let g = 1; g < group; g++) index += (response[g] || '').length
      tokens.push({ start: line.start + index, end: line.start + index + response[group].length, type })
    }
    push(1, 'meta')
    push(3, 'number')
    push(5, 'keyword')
    return true
  }
  return false
}

function detectBodyLanguage(contentType: string, body: string): 'json' | 'html' | 'xml' | 'css' | 'js' | null {
  const type = contentType.toLowerCase()
  if (type.includes('json')) return 'json'
  if (type.includes('html')) return 'html'
  if (type.includes('xml')) return 'xml'
  if (type.includes('css')) return 'css'
  if (type.includes('javascript') || type.includes('ecmascript')) return 'js'
  const trimmed = body.trimStart()
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return 'json'
  if (trimmed.startsWith('<')) {
    if (/^<!doctype\s+html/i.test(trimmed) || /<html[\s>]/i.test(trimmed)) return 'html'
    return 'xml'
  }
  return null
}

export function scanHttp(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const lines = splitLines(code)
  if (!lines.length) return tokens
  const firstMatched = scanHttpFirstLine(tokens, lines[0])
  let headerIndex = firstMatched ? 1 : 0
  let contentType = ''
  let lastWasHeader = false
  let bodyLineIndex = -1

  for (; headerIndex < lines.length; headerIndex++) {
    const line = lines[headerIndex]
    if (line.text.trim() === '') {
      bodyLineIndex = headerIndex + 1
      break
    }
    if (/^[ \t]+\S/.test(line.text) && lastWasHeader) {
      const leading = /^[ \t]*/.exec(line.text)?.[0].length || 0
      tokens.push({ start: line.start + leading, end: line.start + line.text.length, type: 'string' })
      continue
    }
    const header = /^((?::)?[!#$%&'*+\-.^_`|~0-9A-Za-z]+)(:)([ \t]*)(.*)$/.exec(line.text)
    if (!header) {
      if (!firstMatched && tokens.length === 0) continue
      bodyLineIndex = headerIndex
      break
    }
    const name = header[1]
    const nameEnd = line.start + name.length
    tokens.push({ start: line.start, end: nameEnd, type: 'property' })
    tokens.push({ start: nameEnd, end: nameEnd + 1, type: 'punctuation' })
    const valueStart = nameEnd + 1 + header[3].length
    const value = header[4]
    if (value) tokens.push({ start: valueStart, end: valueStart + value.length, type: 'string' })
    if (name.toLowerCase() === 'content-type') contentType = value.trim()
    lastWasHeader = true
  }

  if (bodyLineIndex < 0 || bodyLineIndex >= lines.length) return tokens
  if (!firstMatched && bodyLineIndex === 0) return tokens
  const bodyStart = lines[bodyLineIndex].start
  const body = code.slice(bodyStart)
  if (!body.trim()) return tokens
  const language = detectBodyLanguage(contentType, body)
  if (!language) return tokens
  if (language === 'json') tokens.push(...shift(scanJson(body), bodyStart))
  else if (language === 'css') tokens.push(...shift(scanCss(body), bodyStart))
  else if (language === 'js') tokens.push(...shift(scanJavaScript(body), bodyStart))
  else tokens.push(...shift(scanMarkup(body, language), bodyStart))
  return tokens
}
