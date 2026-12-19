/**
 * HTTP 报文查看器共享类型（纯 TS，无 Vue 依赖）
 */

export type HttpViewMode = 'raw' | 'pretty' | 'hex' | 'render'

export type HttpMessageKind = 'request' | 'response'

export type SniffedContentType = 'json' | 'xml' | 'html' | 'text' | 'binary'

export type HttpTokenType =
  | 'method'
  | 'url'
  | 'protocol'
  | 'status'
  | 'status-text'
  | 'header-name'
  | 'header-sep'
  | 'header-value'
  | 'json-key'
  | 'json-string'
  | 'json-number'
  | 'json-literal'
  | 'json-punct'
  | 'xml-decl'
  | 'xml-comment'
  | 'xml-cdata'
  | 'xml-tag'
  | 'xml-attr-name'
  | 'xml-attr-value'
  | 'xml-text'
  | 'body-text'
  | 'text'

export interface HttpToken {
  type: HttpTokenType
  text: string
  start: number
  end: number
}

/** 高亮行模型：一条物理行及其 token 切片 */
export interface HighlightLine {
  lineNumber: number
  text: string
  tokens: HttpToken[]
}

/** 折叠节点（JSON object/array 或 XML element） */
export interface FoldNode {
  id: string
  kind: 'object' | 'array' | 'element'
  /** 展示用键名：JSON 的 key 或 XML 的 tag */
  key: string
  depth: number
  openLine: number
  closeLine: number
  /** JSON: key/索引链；XML: 带同名索引的标签链 */
  path: Array<string | number>
  children: FoldNode[]
}

export interface PrettyResult {
  ok: boolean
  lines: HighlightLine[]
  nodes: FoldNode[]
  error?: string
}

export interface HexRow {
  offset: string
  hex: string[]
  ascii: string
}

export type CodecKind = 'base64' | 'url' | 'htmlEntity' | 'unicode' | 'hex'

export type CodecDirection = 'encode' | 'decode'

export interface CodecResult {
  ok: boolean
  result: string
  error?: string
}

export interface SearchOptions {
  regex: boolean
  caseSensitive: boolean
  wholeWord: boolean
}

export interface SearchMatch {
  start: number
  end: number
  line: number
  column: number
}

export interface SearchState {
  query: string
  options: SearchOptions
  matches: SearchMatch[]
  activeIndex: number
  error?: string
}

/** XML 节点树（XPath 求值与折叠共用） */
export interface XmlNode {
  name: string
  attributes: Record<string, string>
  children: XmlNode[]
  text: string
}

export interface PathEvalResult {
  ok: boolean
  /** 匹配到的值列表（原始 JS 值或 XmlNode） */
  values: unknown[]
  error?: string
}

export interface HttpMessagePayload {
  content: string | Uint8Array
  contentType?: string
}

export interface HttpMessageMeta {
  protocol?: string
  method?: string
  url?: string
  status?: number
  statusText?: string
}
