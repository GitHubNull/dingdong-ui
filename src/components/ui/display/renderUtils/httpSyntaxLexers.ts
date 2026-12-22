/**
 * 自包含语法高亮词法分析（零第三方依赖）：JSON / XML / HTML / CSS / JavaScript。
 * 产出统一 SyntaxToken（from/to 升序、区间不重叠），className 为固定 .dd-tok-* 类。
 */

export interface SyntaxToken {
  from: number
  to: number
  className: string
}

export type BodyLanguage = 'json' | 'xml' | 'html' | 'css' | 'javascript'

/** 固定 token 类名；颜色映射见 GHttpRenderView.styles.css 的 --g-render-tok-* 变量。 */
export const SYNTAX_TOKENS = {
  keyword: 'dd-tok-keyword',
  string: 'dd-tok-string',
  number: 'dd-tok-number',
  comment: 'dd-tok-comment',
  function: 'dd-tok-function',
  type: 'dd-tok-type',
  operator: 'dd-tok-operator',
  punctuation: 'dd-tok-punctuation',
  variable: 'dd-tok-variable',
  property: 'dd-tok-property',
  meta: 'dd-tok-meta',
  invalid: 'dd-tok-invalid'
} as const

function push(out: SyntaxToken[], from: number, to: number, className: string, offset: number): void {
  if (to > from) out.push({ from: from + offset, to: to + offset, className })
}

const WS_RE = /\s/

export function lexJson(text: string, offset = 0): SyntaxToken[] {
  const out: SyntaxToken[] = []
  const n = text.length
  let i = 0
  while (i < n) {
    const ch = text[i]
    if (ch === '"') {
      const start = i
      i++
      while (i < n) {
        if (text[i] === '\\') {
          i += 2
          continue
        }
        if (text[i] === '"') {
          i++
          break
        }
        i++
      }
      const end = Math.min(i, n)
      let j = end
      while (j < n && WS_RE.test(text[j])) j++
      push(out, start, end, text[j] === ':' ? SYNTAX_TOKENS.property : SYNTAX_TOKENS.string, offset)
      continue
    }
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const start = i
      i++
      while (i < n && /[0-9eE+\-.]/.test(text[i])) i++
      push(out, start, i, SYNTAX_TOKENS.number, offset)
      continue
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i
      while (i < n && /[A-Za-z0-9_$]/.test(text[i])) i++
      const word = text.slice(start, i)
      if (word === 'true' || word === 'false' || word === 'null') {
        push(out, start, i, SYNTAX_TOKENS.number, offset)
      }
      continue
    }
    if ('{}[],:'.includes(ch)) push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
    i++
  }
  return out
}

export function lexCss(text: string, offset = 0): SyntaxToken[] {
  const out: SyntaxToken[] = []
  const n = text.length
  let i = 0
  let blockDepth = 0
  let inValue = false
  while (i < n) {
    const ch = text[i]
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2)
      const stop = end === -1 ? n : end + 2
      push(out, i, stop, SYNTAX_TOKENS.comment, offset)
      i = stop
      continue
    }
    if (ch === '"' || ch === "'") {
      const quote = ch
      const start = i
      i++
      while (i < n && text[i] !== quote) {
        if (text[i] === '\\') i++
        i++
      }
      if (i < n) i++
      push(out, start, i, SYNTAX_TOKENS.string, offset)
      continue
    }
    if (ch === '#' && /[0-9a-fA-F]/.test(text[i + 1] ?? '')) {
      const start = i
      i++
      while (i < n && /[0-9a-fA-F]/.test(text[i])) i++
      push(out, start, i, SYNTAX_TOKENS.number, offset)
      continue
    }
    if ((ch >= '0' && ch <= '9') || (ch === '.' && /[0-9]/.test(text[i + 1] ?? '')) || (ch === '-' && /[0-9.]/.test(text[i + 1] ?? ''))) {
      const start = i
      while (i < n && /[0-9a-zA-Z.%+\-]/.test(text[i])) i++
      push(out, start, i, SYNTAX_TOKENS.number, offset)
      continue
    }
    if (ch === '{') {
      blockDepth++
      inValue = false
      push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
      i++
      continue
    }
    if (ch === '}') {
      blockDepth = Math.max(0, blockDepth - 1)
      inValue = false
      push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
      i++
      continue
    }
    if (ch === ':') {
      inValue = blockDepth > 0
      push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
      i++
      continue
    }
    if (ch === ';') {
      inValue = false
      push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
      i++
      continue
    }
    if (/[A-Za-z_-]/.test(ch)) {
      const start = i
      while (i < n && /[A-Za-z0-9_-]/.test(text[i])) i++
      let j = i
      while (j < n && WS_RE.test(text[j])) j++
      if (inValue) {
        push(out, start, i, SYNTAX_TOKENS.string, offset)
      } else if (blockDepth > 0 && text[j] === ':') {
        push(out, start, i, SYNTAX_TOKENS.property, offset)
      } else if (blockDepth > 0) {
        push(out, start, i, SYNTAX_TOKENS.keyword, offset)
      } else {
        push(out, start, i, SYNTAX_TOKENS.keyword, offset)
      }
      continue
    }
    i++
  }
  return out
}

const JS_KEYWORDS = new Set([
  'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger',
  'default', 'delete', 'do', 'else', 'export', 'extends', 'finally', 'for', 'from', 'function',
  'if', 'import', 'in', 'instanceof', 'let', 'new', 'of', 'return', 'super', 'switch', 'this',
  'throw', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield'
])
const JS_OPERATORS = '=+-*/%<>!&|?~^'

export function lexJavaScript(text: string, offset = 0): SyntaxToken[] {
  const out: SyntaxToken[] = []
  const n = text.length
  let i = 0
  let afterDot = false
  while (i < n) {
    const ch = text[i]
    if (ch === '/' && text[i + 1] === '/') {
      const end = text.indexOf('\n', i + 2)
      const stop = end === -1 ? n : end
      push(out, i, stop, SYNTAX_TOKENS.comment, offset)
      i = stop
      continue
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2)
      const stop = end === -1 ? n : end + 2
      push(out, i, stop, SYNTAX_TOKENS.comment, offset)
      i = stop
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch
      const start = i
      i++
      while (i < n && text[i] !== quote) {
        if (text[i] === '\\') i++
        i++
      }
      if (i < n) i++
      push(out, start, i, SYNTAX_TOKENS.string, offset)
      afterDot = false
      continue
    }
    if (ch >= '0' && ch <= '9') {
      const start = i
      while (i < n && /[0-9a-zA-Z_.]/.test(text[i])) i++
      if ((text[i] === '+' || text[i] === '-') && /[eE]$/.test(text.slice(start, i))) {
        i++
        while (i < n && /[0-9]/.test(text[i])) i++
      }
      push(out, start, i, SYNTAX_TOKENS.number, offset)
      afterDot = false
      continue
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i
      while (i < n && /[A-Za-z0-9_$]/.test(text[i])) i++
      const word = text.slice(start, i)
      let j = i
      while (j < n && WS_RE.test(text[j])) j++
      if (word === 'true' || word === 'false' || word === 'null' || word === 'undefined') {
        push(out, start, i, SYNTAX_TOKENS.number, offset)
      } else if (JS_KEYWORDS.has(word)) {
        push(out, start, i, SYNTAX_TOKENS.keyword, offset)
      } else if (text[j] === '(') {
        push(out, start, i, SYNTAX_TOKENS.function, offset)
      } else if (afterDot) {
        push(out, start, i, SYNTAX_TOKENS.property, offset)
      } else {
        push(out, start, i, SYNTAX_TOKENS.variable, offset)
      }
      afterDot = false
      continue
    }
    if (WS_RE.test(ch)) {
      i++
      continue
    }
    if (ch === '.') {
      push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
      afterDot = true
      i++
      continue
    }
    if ('{}()[];,:'.includes(ch)) {
      push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
      afterDot = false
      i++
      continue
    }
    if (JS_OPERATORS.includes(ch)) {
      push(out, i, i + 1, SYNTAX_TOKENS.operator, offset)
      afterDot = false
      i++
      continue
    }
    afterDot = false
    i++
  }
  return out
}

export function lexXmlLike(text: string, offset = 0, html = false): SyntaxToken[] {
  const out: SyntaxToken[] = []
  const n = text.length
  let i = 0
  while (i < n) {
    if (text.startsWith('<!--', i)) {
      const end = text.indexOf('-->', i + 4)
      const stop = end === -1 ? n : end + 3
      push(out, i, stop, SYNTAX_TOKENS.comment, offset)
      i = stop
      continue
    }
    if (text.startsWith('<![CDATA[', i)) {
      const end = text.indexOf(']]>', i + 9)
      const stop = end === -1 ? n : end + 3
      push(out, i, stop, SYNTAX_TOKENS.string, offset)
      i = stop
      continue
    }
    if (text.startsWith('<?', i)) {
      const end = text.indexOf('?>', i + 2)
      const stop = end === -1 ? n : end + 2
      push(out, i, stop, SYNTAX_TOKENS.meta, offset)
      i = stop
      continue
    }
    if (text.startsWith('<!', i)) {
      const end = text.indexOf('>', i + 2)
      const stop = end === -1 ? n : end + 1
      push(out, i, stop, SYNTAX_TOKENS.meta, offset)
      i = stop
      continue
    }
    if (text[i] === '<') {
      let j = i + 1
      let closing = false
      if (text[j] === '/') {
        closing = true
        j++
      }
      const nameStart = j
      while (j < n && /[A-Za-z0-9_:.-]/.test(text[j])) j++
      const tagName = text.slice(nameStart, j)
      if (!tagName) {
        push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
        i++
        continue
      }
      push(out, i, i + 1 + (closing ? 1 : 0), SYNTAX_TOKENS.punctuation, offset)
      push(out, nameStart, j, SYNTAX_TOKENS.keyword, offset)
      i = j
      let selfClosing = false
      while (i < n && text[i] !== '>') {
        const c = text[i]
        if (WS_RE.test(c)) {
          i++
          continue
        }
        if (c === '/') {
          selfClosing = true
          i++
          continue
        }
        if (c === '"' || c === "'") {
          const quote = c
          const start = i
          i++
          while (i < n && text[i] !== quote) i++
          if (i < n) i++
          push(out, start, i, SYNTAX_TOKENS.string, offset)
          continue
        }
        if (c === '=') {
          push(out, i, i + 1, SYNTAX_TOKENS.operator, offset)
          i++
          continue
        }
        const attrStart = i
        while (i < n && !/[\s=/>]/.test(text[i])) i++
        if (i === attrStart) {
          i++
          continue
        }
        push(out, attrStart, i, SYNTAX_TOKENS.property, offset)
        let k = i
        while (k < n && WS_RE.test(text[k])) k++
        if (text[k] === '=') {
          push(out, k, k + 1, SYNTAX_TOKENS.operator, offset)
          k++
          while (k < n && WS_RE.test(text[k])) k++
          if (k < n && (text[k] === '"' || text[k] === "'")) {
            const quote = text[k]
            const valueStart = k
            k++
            while (k < n && text[k] !== quote) k++
            if (k < n) k++
            push(out, valueStart, k, SYNTAX_TOKENS.string, offset)
          } else {
            const valueStart = k
            while (k < n && !/[\s>]/.test(text[k])) k++
            push(out, valueStart, k, SYNTAX_TOKENS.string, offset)
          }
          i = k
        } else {
          i = k
        }
      }
      if (i < n && text[i] === '>') {
        push(out, i, i + 1, SYNTAX_TOKENS.punctuation, offset)
        i++
      }
      if (html && !closing && !selfClosing && /^(style|script)$/i.test(tagName)) {
        const lower = text.toLowerCase()
        const closeTag = tagName.toLowerCase() === 'style' ? '</style' : '</script'
        const closeIdx = lower.indexOf(closeTag, i)
        const contentEnd = closeIdx === -1 ? n : closeIdx
        const inner = text.slice(i, contentEnd)
        const innerTokens =
          tagName.toLowerCase() === 'style' ? lexCss(inner, offset + i) : lexJavaScript(inner, offset + i)
        out.push(...innerTokens)
        i = contentEnd
      }
      continue
    }
    while (i < n && text[i] !== '<') i++
  }
  return out
}
