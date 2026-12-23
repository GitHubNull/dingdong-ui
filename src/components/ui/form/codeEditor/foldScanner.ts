import { normalizeLanguage } from './highlight'

export interface FoldRange {
  /** 稳定标识：起始括号/标签字符偏移字符串 */
  id: string
  /** 0 起开始行（折叠后保持可见的行） */
  startLine: number
  /** 0 起结束行（折叠隐藏的最后一行，含） */
  endLine: number
  /** 起始 `{`/`[` 或 `<tag` 的字符偏移 */
  openOffset: number
  /** 闭合字符末尾偏移（用于调试与范围判断） */
  endOffset: number
}

const CL_OPEN = new Set(['{', '['])
const CL_MATCH: Record<string, string> = { '}': '{', ']': '[' }

/** 扫描 JSON / JS / Go 的多行花括号与方括号块（忽略字符串、模板串、注释与 JS 正则中的括号） */
function scanBraces(text: string, lang: 'json' | 'js' | 'go'): FoldRange[] {
  const lines: number[] = [0]
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') lines.push(i + 1)
  const lineOf = (offset: number): number => {
    let low = 0
    let high = lines.length - 1
    while (low < high) {
      const mid = Math.floor((low + high + 1) / 2)
      if (lines[mid] <= offset) low = mid
      else high = mid - 1
    }
    return low
  }

  const result: FoldRange[] = []
  const stack: Array<{ char: string; offset: number; line: number }> = []
  let state: 'code' | 'single' | 'double' | 'template' | 'line' | 'block' | 'regex' = 'code'
  let regexClass = false
  let lastSignificant = ''

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]

    if (state === 'line') {
      if (ch === '\n') state = 'code'
      continue
    }
    if (state === 'block') {
      if (ch === '*' && next === '/') { state = 'code'; i++ }
      continue
    }
    if (state === 'single' || state === 'double' || state === 'template') {
      if (ch === '\\') { i++; continue }
      if ((state === 'single' && ch === "'") || (state === 'double' && ch === '"') || (state === 'template' && ch === '`')) {
        state = 'code'
        lastSignificant = ch
      }
      continue
    }
    if (state === 'regex') {
      if (ch === '\\') { i++; continue }
      if (ch === '[') regexClass = true
      else if (ch === ']') regexClass = false
      else if (ch === '/' && !regexClass) { state = 'code'; lastSignificant = '/' }
      else if (ch === '\n') state = 'code'
      continue
    }

    if (ch === '/' && next === '/') { state = 'line'; i++; continue }
    if (ch === '/' && next === '*') { state = 'block'; i++; continue }
    if (ch === "'") { state = 'single'; continue }
    if (ch === '"') { state = 'double'; continue }
    if (ch === '`' && lang !== 'json') { state = 'template'; continue }
    if (ch === '/' && lang === 'js' && (lastSignificant === '' || '(=:[,!&|?{};+-*%<>~^'.includes(lastSignificant))) {
      state = 'regex'
      regexClass = false
      continue
    }
    if (CL_OPEN.has(ch)) {
      stack.push({ char: ch, offset: i, line: lineOf(i) })
      lastSignificant = ch
      continue
    }
    if (CL_MATCH[ch]) {
      for (let s = stack.length - 1; s >= 0; s--) {
        if (stack[s].char === CL_MATCH[ch]) {
          const open = stack[s]
          stack.length = s
          const closeLine = lineOf(i)
          if (closeLine > open.line) {
            result.push({
              id: String(open.offset),
              startLine: open.line,
              endLine: closeLine,
              openOffset: open.offset,
              endOffset: i + 1
            })
          }
          break
        }
      }
      lastSignificant = ch
      continue
    }
    if (!/\s/.test(ch)) lastSignificant = ch
  }
  return result.sort((a, b) => a.startLine - b.startLine || b.endLine - a.endLine)
}

/** 扫描 XML 多行元素（忽略注释、CDATA、处理指令、DOCTYPE 与自闭合标签，容忍未闭合标签不误报） */
function scanXmlElements(text: string): FoldRange[] {
  const result: FoldRange[] = []
  const stack: Array<{ name: string; openOffset: number; startLine: number }> = []
  let line = 0
  let i = 0
  const lineAt = (offset: number, currentLine: number, currentLineOffset: number): number => {
    let l = currentLine
    for (let k = currentLineOffset; k < offset; k++) if (text[k] === '\n') l++
    return l
  }

  while (i < text.length) {
    if (text[i] !== '<') {
      if (text[i] === '\n') line++
      i++
      continue
    }
    if (text.startsWith('<!--', i)) {
      const end = text.indexOf('-->', i + 4)
      const stop = end === -1 ? text.length : end + 3
      for (let k = i; k < stop; k++) if (text[k] === '\n') line++
      i = stop
      continue
    }
    if (text.startsWith('<![CDATA[', i)) {
      const end = text.indexOf(']]>', i + 9)
      const stop = end === -1 ? text.length : end + 3
      for (let k = i; k < stop; k++) if (text[k] === '\n') line++
      i = stop
      continue
    }
    if (text.startsWith('<?', i)) {
      const end = text.indexOf('?>', i + 2)
      const stop = end === -1 ? text.length : end + 2
      for (let k = i; k < stop; k++) if (text[k] === '\n') line++
      i = stop
      continue
    }
    if (text.startsWith('<!', i)) {
      let quote = ''
      let depth = 0
      let j = i + 2
      for (; j < text.length; j++) {
        const c = text[j]
        if (quote) { if (c === quote) quote = ''; continue }
        if (c === '"' || c === "'") { quote = c; continue }
        if (c === '[') depth++
        else if (c === ']') depth = Math.max(0, depth - 1)
        else if (c === '>' && depth === 0) break
      }
      const stop = Math.min(text.length, j + 1)
      for (let k = i; k < stop; k++) if (text[k] === '\n') line++
      i = stop
      continue
    }

    const isClose = text[i + 1] === '/'
    const nameMatch = /^<\/?([A-Za-z_][\w:.-]*)/.exec(text.slice(i, i + 120))
    if (!nameMatch) { i++; continue }
    const name = nameMatch[1]
    const tagOpenLine = line
    const tagOpenLineOffset = i
    let quote = ''
    let j = i + nameMatch[0].length
    for (; j < text.length; j++) {
      const c = text[j]
      if (quote) { if (c === quote) quote = ''; continue }
      if (c === '"' || c === "'") { quote = c; continue }
      if (c === '>') break
    }
    const endIdx = j
    for (let k = tagOpenLineOffset; k <= Math.min(endIdx, text.length - 1); k++) if (text[k] === '\n') line++
    const beforeGt = text.slice(Math.max(i, endIdx - 2), endIdx).trim()
    const selfClosing = beforeGt.endsWith('/')

    if (isClose) {
      for (let s = stack.length - 1; s >= 0; s--) {
        if (stack[s].name === name) {
          const entry = stack[s]
          stack.length = s
          const closeLine = lineAt(endIdx, tagOpenLine, tagOpenLineOffset)
          if (closeLine > entry.startLine) {
            result.push({
              id: String(entry.openOffset),
              startLine: entry.startLine,
              endLine: closeLine,
              openOffset: entry.openOffset,
              endOffset: Math.min(text.length, endIdx + 1)
            })
          }
          break
        }
      }
    } else if (!selfClosing) {
      stack.push({ name, openOffset: i, startLine: tagOpenLine })
    }
    i = endIdx + 1
  }
  return result.sort((a, b) => a.startLine - b.startLine || b.endLine - a.endLine)
}

/** 按语言扫描可折叠区间（支持 json、xml、js/ts 及别名、go/golang；其他语言返回空数组） */
export function scanFoldRanges(text: string, language: string): FoldRange[] {
  if (!text) return []
  const lang = normalizeLanguage(language)
  if (lang === 'json') return scanBraces(text, 'json')
  if (lang === 'js') return scanBraces(text, 'js')
  if (lang === 'go') return scanBraces(text, 'go')
  if (lang === 'xml') return scanXmlElements(text)
  return []
}
