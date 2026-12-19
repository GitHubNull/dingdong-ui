/**
 * XPath 子集求值器（自实现，基于 httpFoldTree 的 XmlNode 树，不用 DOMParser）。
 * 支持：/ 绝对、// 任意深度、tag / *、连续段、段内 [n]（1 基）/ [@attr='v'] 谓词、末尾 text()。
 * 非法表达式返回 { ok:false, error }，不抛异常。
 */
import type { PathEvalResult, XmlNode } from './httpTypes'

interface Segment {
  name: string
  descendant: boolean
  predicates: Array<{ type: 'index'; index: number } | { type: 'attr'; name: string; value: string }>
}

interface ParseResult {
  ok: boolean
  segments?: Segment[]
  textOnly?: boolean
  error?: string
}

export function parseXPath(expr: string): ParseResult {
  if (!expr.startsWith('/')) return { ok: false, error: '表达式必须以 / 开头' }
  const segments: Segment[] = []
  let i = 0
  const n = expr.length
  let textOnly = false

  while (i < n) {
    let descendant = false
    if (expr.startsWith('//', i)) {
      descendant = true
      i += 2
    } else if (expr[i] === '/') {
      i++
    } else {
      return { ok: false, error: `期望 /（位置 ${i}）` }
    }
    if (expr.startsWith('text()', i)) {
      if (i + 6 !== n) return { ok: false, error: 'text() 只允许出现在表达式末尾' }
      textOnly = true
      i += 6
      break
    }
    const m = /^[\w.:-]+|\*/.exec(expr.slice(i))
    if (!m) return { ok: false, error: `缺少节点名（位置 ${i}）` }
    const segment: Segment = { name: m[0], descendant, predicates: [] }
    i += m[0].length
    while (expr[i] === '[') {
      const end = expr.indexOf(']', i + 1)
      if (end === -1) return { ok: false, error: `缺少 ]（位置 ${i}）` }
      const inner = expr.slice(i + 1, end).trim()
      if (/^\d+$/.test(inner)) {
        segment.predicates.push({ type: 'index', index: parseInt(inner, 10) })
      } else {
        const attr = /^@([\w.:-]+)\s*=\s*'([^']*)'$|^@([\w.:-]+)\s*=\s*"([^"]*)"$/.exec(inner)
        if (!attr) return { ok: false, error: `无法解析的谓词 [${inner}]（位置 ${i}）` }
        segment.predicates.push({ type: 'attr', name: attr[1] ?? attr[3], value: attr[2] ?? attr[4] })
      }
      i = end + 1
    }
    segments.push(segment)
  }

  if (segments.length === 0) return { ok: false, error: '表达式为空' }
  return { ok: true, segments, textOnly }
}

export function evalXPath(root: XmlNode, expr: string): PathEvalResult {
  const parsed = parseXPath(expr)
  if (!parsed.ok || !parsed.segments) return { ok: false, values: [], error: parsed.error }

  // 虚拟文档节点：首个段匹配根元素自身
  const doc: XmlNode = { name: '#document', attributes: {}, children: [root], text: '' }
  let current: XmlNode[] = [doc]
  for (let s = 0; s < parsed.segments.length; s++) {
    const seg = parsed.segments[s]
    let matched: XmlNode[] = []
    for (const node of current) {
      const candidates = seg.descendant ? descendants(node) : node.children
      matched.push(...candidates.filter(c => seg.name === '*' || c.name === seg.name))
    }
    for (const pred of seg.predicates) {
      if (pred.type === 'attr') {
        matched = matched.filter(c => c.attributes[pred.name] === pred.value)
      } else {
        // [n]：按各自父节点的同名兄弟组取第 n 个（1 基）。简化实现：对整体匹配列表按名称分组取 n。
        matched = matched.filter((c) => {
          return nthOfName(current, seg, c) === pred.index
        })
      }
    }
    current = matched
  }

  if (parsed.textOnly) {
    return { ok: true, values: current.map(c => c.text.trim()).filter(t => t !== '') }
  }
  return { ok: true, values: current }
}

function descendants(node: XmlNode): XmlNode[] {
  const out: XmlNode[] = []
  const walk = (n: XmlNode) => {
    for (const c of n.children) {
      out.push(c)
      walk(c)
    }
  }
  walk(node)
  return out
}

/** 计算 node 在其匹配来源组中按名称的序号（1 基） */
function nthOfName(prevLevel: XmlNode[], seg: Segment, node: XmlNode): number {
  let count = 0
  for (const parent of prevLevel) {
    const candidates = seg.descendant ? descendants(parent) : parent.children
    for (const c of candidates) {
      if (seg.name === '*' || c.name === seg.name) {
        count++
        if (c === node) return count
      }
    }
  }
  return -1
}

/** XmlNode 序列化回 XML 文本（结果预览用） */
export function serializeXml(node: XmlNode, indent = ''): string {
  const attrs = Object.entries(node.attributes).map(([k, v]) => ` ${k}="${v}"`).join('')
  const open = `${indent}<${node.name}${attrs}>`
  if (node.children.length === 0) {
    const text = node.text.trim()
    return `${open}${text}</${node.name}>`
  }
  const lines = [open]
  const text = node.text.trim()
  if (text !== '') lines.push(`${indent}  ${text}`)
  for (const c of node.children) lines.push(serializeXml(c, indent + '  '))
  lines.push(`${indent}</${node.name}>`)
  return lines.join('\n')
}
