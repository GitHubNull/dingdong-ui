/**
 * JSON/XML 折叠树 + pretty print：宽松解析 → 缩进行 + 折叠节点（记录起止行与结构化路径）。
 * 解析失败（截断报文常见）返回 ok:false，调用方降级 raw 展示。
 */
import type { FoldNode, HighlightLine, PrettyResult, XmlNode } from './httpTypes'
import { tokenizeJson, tokenizeXml } from './httpTokenizer'
import { splitTokensToLines } from './httpHighlight'

const INDENT = '  '

// ---------- JSON ----------

export function buildJsonPretty(body: string): PrettyResult {
  let value: unknown
  try {
    value = JSON.parse(body)
  } catch (e) {
    return { ok: false, lines: [], nodes: [], error: e instanceof Error ? e.message : String(e) }
  }
  const textLines: string[] = []
  const nodes: FoldNode[] = []
  let seq = 0

  const print = (val: unknown, depth: number, key: string, path: Array<string | number>): void => {
    const pad = INDENT.repeat(depth)
    const prefix = key === '' ? pad : `${pad}${JSON.stringify(key)}: `
    if (val === null || typeof val !== 'object') {
      textLines.push(prefix + primitiveText(val))
      return
    }
    const isArray = Array.isArray(val)
    const node: FoldNode = {
      id: `n${seq++}`,
      kind: isArray ? 'array' : 'object',
      key,
      depth,
      openLine: textLines.length + 1,
      closeLine: -1,
      path: [...path],
      children: []
    }
    nodes.push(node)
    textLines.push(prefix + (isArray ? '[' : '{'))

    const entries = isArray
      ? (val as unknown[]).map((v, i) => ({ k: String(i), v }))
      : Object.entries(val as Record<string, unknown>).map(([k, v]) => ({ k, v }))

    entries.forEach(({ k, v }, idx) => {
      const before = textLines.length
      print(v, depth + 1, isArray ? '' : k, [...path, isArray ? idx : k])
      if (idx < entries.length - 1) {
        textLines[textLines.length - 1] += ','
      }
      void before
    })

    textLines.push(pad + (isArray ? ']' : '}'))
    node.closeLine = textLines.length
    // 挂到父节点 children（按 openLine 顺序，父节点必然先入栈）
    const parent = nodes.find(n => n !== node && n.closeLine === -1 && n.depth === depth - 1 && isAncestor(n, node))
    if (parent) parent.children.push(node)
  }

  const rootKey = ''
  print(value, 0, rootKey, [])
  return finishPretty(textLines, nodes, 'json')
}

function isAncestor(maybeParent: FoldNode, node: FoldNode): boolean {
  if (maybeParent.path.length !== node.path.length - 1) return false
  return maybeParent.path.every((p, i) => p === node.path[i])
}

function primitiveText(val: unknown): string {
  if (typeof val === 'string') return JSON.stringify(val)
  return String(val)
}

/** 顶层节点列表（children 之外的森林） */
export function rootNodes(nodes: FoldNode[]): FoldNode[] {
  const childIds = new Set<string>()
  for (const n of nodes) for (const c of n.children) childIds.add(c.id)
  return nodes.filter(n => !childIds.has(n.id))
}

// ---------- XML ----------

export function parseXml(body: string): { ok: boolean; root?: XmlNode; error?: string } {
  let i = 0
  const n = body.length
  const stack: XmlNode[] = []
  let root: XmlNode | undefined

  const error = (msg: string) => ({ ok: false as const, error: `${msg}（位置 ${i}）` })

  while (i < n) {
    if (body.startsWith('<!--', i)) {
      const end = body.indexOf('-->', i + 4)
      if (end === -1) return error('注释未闭合')
      i = end + 3
      continue
    }
    if (body.startsWith('<![CDATA[', i)) {
      const end = body.indexOf(']]>', i + 9)
      if (end === -1) return error('CDATA 未闭合')
      const text = body.slice(i + 9, end)
      if (stack.length > 0) stack[stack.length - 1].text += text
      i = end + 3
      continue
    }
    if (body.startsWith('<?', i)) {
      const end = body.indexOf('?>', i + 2)
      if (end === -1) return error('声明未闭合')
      i = end + 2
      continue
    }
    if (body.startsWith('<!', i)) {
      const end = body.indexOf('>', i + 2)
      if (end === -1) return error('DOCTYPE 未闭合')
      i = end + 1
      continue
    }
    if (body.startsWith('</', i)) {
      const end = body.indexOf('>', i + 2)
      if (end === -1) return error('闭合标签未结束')
      const name = body.slice(i + 2, end).trim()
      const top = stack.pop()
      if (!top || top.name !== name) return error(`闭合标签不匹配：期望 ${top?.name ?? '无'}，实际 ${name}`)
      i = end + 1
      continue
    }
    if (body[i] === '<') {
      const end = body.indexOf('>', i + 1)
      if (end === -1) return error('标签未闭合')
      const raw = body.slice(i + 1, end)
      const selfClose = raw.endsWith('/')
      const inner = selfClose ? raw.slice(0, -1) : raw
      const nameMatch = /^([^\s/>]+)/.exec(inner)
      if (!nameMatch) return error('标签名为空')
      const node: XmlNode = { name: nameMatch[1], attributes: parseAttrs(inner.slice(nameMatch[1].length)), children: [], text: '' }
      if (stack.length > 0) stack[stack.length - 1].children.push(node)
      else if (!root) root = node
      else return error('存在多个根元素')
      if (!selfClose) stack.push(node)
      i = end + 1
      continue
    }
    // 文本
    const start = i
    while (i < n && body[i] !== '<') i++
    const text = body.slice(start, i)
    if (stack.length > 0) stack[stack.length - 1].text += text
    else if (text.trim() !== '') return error('根元素外存在文本')
  }
  if (stack.length > 0) return error(`标签未闭合：${stack[stack.length - 1].name}`)
  if (!root) return { ok: false, error: '空文档' }
  return { ok: true, root }
}

function parseAttrs(text: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  const re = /([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    attrs[m[1]] = m[3] ?? m[4] ?? ''
  }
  return attrs
}

export function buildXmlPretty(body: string): PrettyResult {
  const parsed = parseXml(body)
  if (!parsed.ok || !parsed.root) {
    return { ok: false, lines: [], nodes: [], error: parsed.error }
  }
  const textLines: string[] = []
  const nodes: FoldNode[] = []
  let seq = 0

  const escapeText = (t: string) => t
  const attrsText = (node: XmlNode) =>
    Object.entries(node.attributes).map(([k, v]) => ` ${k}="${v}"`).join('')

  const print = (node: XmlNode, depth: number, path: Array<string | number>): void => {
    const pad = INDENT.repeat(depth)
    const open = `<${node.name}${attrsText(node)}>`
    const close = `</${node.name}>`
    const text = node.text.trim()
    if (node.children.length === 0) {
      if (text === '') textLines.push(`${pad}${open}${close}`)
      else textLines.push(`${pad}${open}${escapeText(text)}${close}`)
      return
    }
    const fold: FoldNode = {
      id: `x${seq++}`,
      kind: 'element',
      key: node.name,
      depth,
      openLine: textLines.length + 1,
      closeLine: -1,
      path: [...path],
      children: []
    }
    nodes.push(fold)
    textLines.push(pad + open)
    if (text !== '') textLines.push(pad + INDENT + escapeText(text))

    // 同名兄弟节点计数 → 路径带 1 基索引
    const counters = new Map<string, number>()
    for (const child of node.children) {
      const idx = (counters.get(child.name) ?? 0) + 1
      counters.set(child.name, idx)
      print(child, depth + 1, [...path, `${child.name}[${idx}]`])
    }

    textLines.push(pad + close)
    fold.closeLine = textLines.length
    const parent = nodes.find(p => p !== fold && p.closeLine === -1 && p.depth === depth - 1 && isAncestor(p, fold))
    if (parent) parent.children.push(fold)
  }

  print(parsed.root, 0, [`${parsed.root.name}[1]`])
  return finishPretty(textLines, nodes, 'xml')
}

// ---------- 共用收尾 ----------

function finishPretty(textLines: string[], nodes: FoldNode[], lang: 'json' | 'xml'): PrettyResult {
  const text = textLines.join('\n')
  const tokens: import('./httpTypes').HttpToken[] = []
  if (lang === 'json') tokenizeJson(text, 0, tokens)
  else tokenizeXml(text, 0, tokens)
  const lines: HighlightLine[] = splitTokensToLines(text, tokens)
  return { ok: true, lines, nodes }
}

/**
 * 计算折叠后的可见行：跳过处于折叠节点 (openLine, closeLine] 区间的行。
 * 返回可见行（保持原 lineNumber）。
 */
export function visibleLines(lines: HighlightLine[], nodes: FoldNode[], collapsed: Set<string>): HighlightLine[] {
  if (collapsed.size === 0) return lines
  const ranges = nodes.filter(n => collapsed.has(n.id) && n.closeLine > n.openLine)
  if (ranges.length === 0) return lines
  return lines.filter(line => {
    const ln = line.lineNumber
    for (const r of ranges) {
      if (ln > r.openLine && ln <= r.closeLine) return false
    }
    return true
  })
}

/** 行号 → 该行可折叠节点（行首恰为某节点 openLine） */
export function nodeAtLine(nodes: FoldNode[], lineNumber: number): FoldNode | undefined {
  return nodes.find(n => n.openLine === lineNumber && n.closeLine > n.openLine)
}

export function collapseAll(nodes: FoldNode[]): Set<string> {
  return new Set(nodes.filter(n => n.closeLine > n.openLine).map(n => n.id))
}


/** HTML/宽松 XML：严格解析失败时按标签边界（><）换行降级展示（不生成折叠节点） */
export function buildMarkupPretty(body: string): PrettyResult {
  const exact = buildXmlPretty(body)
  if (exact.ok) return exact
  const trimmed = body.trim()
  if (!trimmed.startsWith('<')) return exact
  const formatted = trimmed.replace(/>\s*</g, '>\n<')
  const lines: HighlightLine[] = formatted.split('\n').map((text, index) => ({
    lineNumber: index + 1,
    text,
    tokens: []
  }))
  return { ok: true, lines, nodes: [] }
}
