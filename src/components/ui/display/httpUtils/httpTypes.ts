/**
 * HTTP 报文查看器共享类型（纯 TS，无 Vue 依赖）
 */

export type HttpViewMode = 'raw' | 'pretty' | 'hex' | 'render'

/** 额外视图页签（如手动流水线结果页签）：展示时复用约定基础视图 */
export interface HttpExtraView {
  id: string
  label: string
  view?: HttpViewMode
}

export interface HttpFontSettings {
  family?: string
  size?: number
  lineHeight?: number
}

export type HttpContextMenuMode = 'library' | 'none' | 'custom'

/** 渲染视图外部动作（宿主可注入 Tauri 保存对话框/剪贴板实现） */
export interface HttpRenderServices {
  saveFile?: (content: string, filename: string, mime: string) => Promise<void> | void
  copyText?: (text: string) => Promise<void> | void
}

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
  /** 可选原始字节（hex 视图精确展示/编辑用；缺省由 content 推导） */
  bytes?: Uint8Array
}

export interface HttpMessageMeta {
  protocol?: string
  method?: string
  url?: string
  status?: number
  statusText?: string
  /** 额外徽标文案（如「已解码」），显示在页签与面板头 */
  badges?: string[]
}

/** Header 展示层选项（仅作用于 pretty 视图显示，不修改原始报文数据） */
export interface HttpHeaderViewOptions {
  /** 覆盖内置低价值头清单（缺省用内置列表） */
  defaultNoiseHeaders?: string[]
  /** 追加低价值头（与生效默认合并并大小写不敏感去重） */
  extraNoiseHeaders?: string[]
  /** 初始是否隐藏低价值头（默认 false） */
  hideNoiseHeaders?: boolean
  /** 初始是否本地化时间头显示（默认 false） */
  localizeDates?: boolean
  /** 时间本地化格式（默认 YYYY-MM-DD HH:mm:ss.SSSS） */
  dateFormat?: string
}

/** 选区背景高亮类型：普通底色 / 荧光笔色 */
export type HttpHighlightKind = 'normal' | 'fluorescent'

/** 报文文本高亮区间（start/end 为该视图规范行文本字符偏移，Hex/二进制视图不生效） */
export interface HttpHighlightRange {
  start: number
  end: number
  /** 背景色（CSS 颜色，支持 rgb(var(--c-*, ...))，缺省回退默认色） */
  color?: string
  /** 永久标记：宿主应写入工程持久化；缺省/false = 一次性（仅会话内存） */
  persist?: boolean
  /** 创建时所在视图（raw/pretty，面板自动标注）；缺省 = 兼容旧数据，所有文本视图都显示 */
  view?: 'raw' | 'pretty'
}

export interface HttpHighlightPreset {
  key: string
  kind: HttpHighlightKind
  value: string
}

/** GHttpMessageViewer 按请求/响应侧隔离的高亮映射（v-model:highlights） */
export type HttpViewerHighlights = Partial<Record<HttpMessageKind, HttpHighlightRange[]>>

/** GHttpMessageViewer 按请求/响应侧隔离的行号标记映射（v-model:bookmarks） */
export type HttpViewerBookmarks = Partial<Record<HttpMessageKind, import('../../types/form').CodeEditorBookmark[]>>
