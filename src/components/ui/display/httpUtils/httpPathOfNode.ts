/**
 * 折叠树节点 → 路径表达式反推：
 * JSON 节点 → JSONPath（$.store.book[0]）；XML 节点 → XPath（/store/book[1]）。
 */
import type { FoldNode } from './httpTypes'

const SAFE_KEY_RE = /^[A-Za-z_$][\w$-]*$/

export function jsonPathOfNode(node: FoldNode): string {
  let expr = '$'
  for (const seg of node.path) {
    if (typeof seg === 'number') {
      expr += `[${seg}]`
    } else if (SAFE_KEY_RE.test(seg)) {
      expr += `.${seg}`
    } else {
      expr += `['${seg.replace(/'/g, "\\'")}']`
    }
  }
  return expr
}

export function xPathOfNode(node: FoldNode): string {
  // XML 路径段已带 1 基索引：tag[n]
  return '/' + node.path.map(String).join('/')
}

export function pathOfNode(node: FoldNode, lang: 'json' | 'xml'): string {
  return lang === 'json' ? jsonPathOfNode(node) : xPathOfNode(node)
}
