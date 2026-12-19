/**
 * HTTP 报文 tokenizer：分段（请求行/状态行、headers、body）并对 JSON/XML body 内嵌高亮。
 * 纯函数，无 DOM 依赖。
 */
import type { HttpMessageKind, HttpToken, HttpTokenType, SniffedContentType } from './httpTypes'
import { sniffContentType } from './httpSniff'

export interface TokenizeOptions {
  kind?: HttpMessageKind
  /** 显式指定 body 类型，缺省自动嗅探 */
  bodyType?: SniffedContentType
}

const WS_RE = /\s/

function pushToken(out: HttpToken[], type: HttpTokenType, text: string, start: number) {
  if (text.length === 0) return
  out.push({ type, text, start, end: start + text.length })
}

/** 切出 head / body。兼容 \r\n\r\n 与 \n\n。 */
export function splitHeadBody(content: string): { head: string; body: string; bodyOffset: number } {
  const crlf = content.indexOf('\r\n\r\n')
  const lf = content.indexOf('\n\n')
  if (crlf === -1 && lf === -1) return { head: content, body: '', bodyOffset: content.length }
  if (crlf !== -1 && (lf === -1 || crlf <= lf)) {
    return { head: content.slice(0, crlf), body: content.slice(crlf + 4), bodyOffset: crlf + 4 }
  }
  return { head: content.slice(0, lf), body: content.slice(lf + 2), bodyOffset: lf + 2 }
}

/** 首行：请求 METHOD URL PROTOCOL；响应 PROTOCOL STATUS TEXT */
function tokenizeStartLine(line: string, offset: number, kind: HttpMessageKind, out: HttpToken[]) {
  const parts = line.split(/\s+/)
  const consumed: number[] = []
  let cursor = 0
  for (const p of parts) {
    const idx = line.indexOf(p, cursor)
    consumed.push(idx)
    cursor = idx + p.length
  }
  if (parts.length === 0 || parts[0] === '') {
    pushToken(out, 'text', line, offset)
    return
  }
  if (kind === 'request') {
    const types: HttpTokenType[] = ['method', 'url', 'protocol']
    parts.forEach((p, i) => {
      pushToken(out, types[Math.min(i, 2)], p, offset + consumed[i])
    })
  } else {
    pushToken(out, 'protocol', parts[0], offset + consumed[0])
    if (parts.length > 1) pushToken(out, 'status', parts[1], offset + consumed[1])
    if (parts.length > 2) {
      // status-text 合并为单个 token（行尾剩余部分）
      const start = consumed[2]
      pushToken(out, 'status-text', line.slice(start), offset + start)
    }
  }
}

/** headers 逐行：name / sep / value */
function tokenizeHeaders(lines: string[], offset: number, out: HttpToken[]): number {
  let cursor = offset
  for (const line of lines) {
    const colon = line.indexOf(':')
    if (colon > 0) {
      pushToken(out, 'header-name', line.slice(0, colon), cursor)
      pushToken(out, 'header-sep', ':', cursor + colon)
      const value = line.slice(colon + 1)
      pushToken(out, 'header-value', value, cursor + colon + 1)
    } else {
      pushToken(out, 'text', line, cursor)
    }
    cursor += line.length + 1 // + '\n'
  }
  return cursor
}

const JSON_ESCAPABLE = /["\\/bfnrtu]/

/** JSON body tokenizer（宽松：未闭合串/数字容错，不把整段标错） */
export function tokenizeJson(body: string, offset: number, out: HttpToken[]) {
  let i = 0
  const n = body.length
  let expectKey = false
  const stack: string[] = []

  const readString = (): { text: string; closed: boolean } => {
    const start = i
    i++ // 开引号
    while (i < n) {
      const c = body[i]
      if (c === '\\') {
        const next = body[i + 1]
        if (next !== undefined && JSON_ESCAPABLE.test(next)) {
          i += 2
          continue
        }
        i += 1
        continue
      }
      if (c === '"') {
        i++
        return { text: body.slice(start, i), closed: true }
      }
      i++
    }
    return { text: body.slice(start), closed: false }
  }

  while (i < n) {
    const c = body[i]
    if (WS_RE.test(c)) {
      const start = i
      while (i < n && WS_RE.test(body[i])) i++
      pushToken(out, 'text', body.slice(start, i), offset + start)
      continue
    }
    if (c === '{' || c === '[') {
      stack.push(c)
      expectKey = c === '{'
      pushToken(out, 'json-punct', c, offset + i)
      i++
      continue
    }
    if (c === '}' || c === ']') {
      stack.pop()
      expectKey = false
      pushToken(out, 'json-punct', c, offset + i)
      i++
      continue
    }
    if (c === ',') {
      expectKey = stack[stack.length - 1] === '{'
      pushToken(out, 'json-punct', c, offset + i)
      i++
      continue
    }
    if (c === ':') {
      expectKey = false
      pushToken(out, 'json-punct', c, offset + i)
      i++
      continue
    }
    if (c === '"') {
      const { text } = readString()
      pushToken(out, expectKey ? 'json-key' : 'json-string', text, offset + (i - text.length))
      continue
    }
    if (c === '-' || (c >= '0' && c <= '9')) {
      const start = i
      i++
      while (i < n && /[0-9eE+\-.]/.test(body[i])) i++
      pushToken(out, 'json-number', body.slice(start, i), offset + start)
      continue
    }
    if (/[a-zA-Z]/.test(c)) {
      const start = i
      while (i < n && /[a-zA-Z]/.test(body[i])) i++
      pushToken(out, 'json-literal', body.slice(start, i), offset + start)
      continue
    }
    pushToken(out, 'text', c, offset + i)
    i++
  }
}

/** XML body tokenizer（宽松状态机，容错未闭合） */
export function tokenizeXml(body: string, offset: number, out: HttpToken[]) {
  let i = 0
  const n = body.length
  while (i < n) {
    if (body.startsWith('<!--', i)) {
      const end = body.indexOf('-->', i + 4)
      const stop = end === -1 ? n : end + 3
      pushToken(out, 'xml-comment', body.slice(i, stop), offset + i)
      i = stop
      continue
    }
    if (body.startsWith('<![CDATA[', i)) {
      const end = body.indexOf(']]>', i + 9)
      const stop = end === -1 ? n : end + 3
      pushToken(out, 'xml-cdata', body.slice(i, stop), offset + i)
      i = stop
      continue
    }
    if (body.startsWith('<?', i)) {
      const end = body.indexOf('?>', i + 2)
      const stop = end === -1 ? n : end + 2
      pushToken(out, 'xml-decl', body.slice(i, stop), offset + i)
      i = stop
      continue
    }
    if (body.startsWith('<!', i)) {
      const end = body.indexOf('>', i + 2)
      const stop = end === -1 ? n : end + 1
      pushToken(out, 'xml-decl', body.slice(i, stop), offset + i)
      i = stop
      continue
    }
    if (body[i] === '<') {
      // 标签：tag 名、属性名/值、闭合符
      const start = i
      i++
      if (body[i] === '/') i++
      const nameStart = i
      while (i < n && !/[\s/>]/.test(body[i])) i++
      pushToken(out, 'xml-tag', body.slice(start, i), offset + start)
      void nameStart
      // 属性区
      while (i < n && body[i] !== '>') {
        const c = body[i]
        if (WS_RE.test(c)) {
          const s = i
          while (i < n && WS_RE.test(body[i])) i++
          pushToken(out, 'text', body.slice(s, i), offset + s)
          continue
        }
        if (c === '/') {
          pushToken(out, 'xml-tag', '/', offset + i)
          i++
          continue
        }
        if (c === '"' || c === "'") {
          const quote = c
          const s = i
          i++
          while (i < n && body[i] !== quote) i++
          if (i < n) i++
          pushToken(out, 'xml-attr-value', body.slice(s, i), offset + s)
          continue
        }
        const s = i
        while (i < n && !/[\s=>/]/.test(body[i])) i++
        if (i === s) {
          pushToken(out, 'text', body[i], offset + i)
          i++
          continue
        }
        pushToken(out, 'xml-attr-name', body.slice(s, i), offset + s)
        if (body[i] === '=') {
          pushToken(out, 'text', '=', offset + i)
          i++
        }
      }
      if (i < n && body[i] === '>') {
        pushToken(out, 'xml-tag', '>', offset + i)
        i++
      }
      continue
    }
    // 文本节点
    const start = i
    while (i < n && body[i] !== '<') i++
    pushToken(out, 'xml-text', body.slice(start, i), offset + start)
  }
}

/**
 * 全报文 tokenize：head 段 + body 段（按嗅探类型内嵌高亮）。
 */
export function tokenizeHttpMessage(content: string, options: TokenizeOptions = {}): HttpToken[] {
  const kind = options.kind ?? 'request'
  const out: HttpToken[] = []
  const { head, body, bodyOffset } = splitHeadBody(content)

  const lines = head.split('\n')
  if (lines.length > 0) {
    tokenizeStartLine(lines[0].replace(/\r$/, ''), 0, kind, out)
    const headerLines = lines.slice(1).map(l => l.replace(/\r$/, ''))
    let cursor = lines[0].length + 1
    tokenizeHeaders(headerLines, cursor, out)
  }

  if (body.length > 0) {
    const type = options.bodyType ?? sniffContentType(content).type
    if (type === 'json') tokenizeJson(body, bodyOffset, out)
    else if (type === 'xml' || type === 'html') tokenizeXml(body, bodyOffset, out)
    else pushToken(out, 'body-text', body, bodyOffset)
  }

  return out
}
