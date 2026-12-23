import type { BinaryHighlightColor } from './binaryHighlight'

export type { BinaryHighlightColor }

export interface BinaryByteRange {
  /** 起始字节偏移（含） */
  start: number
  /** 结束字节偏移（含） */
  end: number
}

export interface BinaryChangePatch {
  offset: number
  oldBytes: Uint8Array
  newBytes: Uint8Array
}

export interface BinaryChangeEvent {
  patches: BinaryChangePatch[]
  source: 'edit' | 'undo' | 'redo' | 'external'
}

/** 预留懒加载数据源接口：大文件场景可由宿主按页异步拉取与写回 */
export interface BinaryDataSource {
  size(): number
  read(offset: number, length: number): Uint8Array | Promise<Uint8Array>
  write?(offset: number, bytes: Uint8Array): void | Promise<void>
  snapshot?(): Uint8Array | Promise<Uint8Array>
}

/** 统一二进制文档抽象（单代码路径，定长覆写模型） */
export interface BinaryDocument {
  size(): number
  read(offset: number, length: number): Uint8Array
  readAsync(offset: number, length: number): Promise<Uint8Array>
  write(offset: number, bytes: Uint8Array, source?: BinaryChangeEvent['source']): BinaryChangePatch | null
  writeBatch(
    entries: Array<{ offset: number; bytes: Uint8Array }>,
    source?: BinaryChangeEvent['source']
  ): BinaryChangePatch[]
  toUint8Array(): Uint8Array
  onChange(listener: (event: BinaryChangeEvent) => void): () => void
}

/** 预留区间高亮（未来 Templates 外挂层可直接映射字段到字节区间） */
export interface BinaryHighlightRange {
  id?: string
  start: number
  end: number
  color?: BinaryHighlightColor
  label?: string
}

export interface BinaryBookmark {
  id: string
  offset: number
  label: string
  length?: number
  color?: BinaryHighlightColor
}

export type BinaryHashAlgorithm = 'MD5' | 'SHA-1' | 'SHA-256'
export type BinaryHashScope = 'all' | 'selection'

export interface BinaryHashRequest {
  algorithm: BinaryHashAlgorithm
  scope: BinaryHashScope
  range: BinaryByteRange
  bytes: Uint8Array
}

/** 宿主异步校验和回调（耗时计算交由后端/Rust 执行） */
export type BinaryHashProvider = (request: BinaryHashRequest) => Promise<string>

export type BinarySearchMode = 'hex' | 'text'

export interface BinarySearchQuery {
  mode: BinarySearchMode
  pattern: string
  caseSensitive?: boolean
}

export interface BinarySearchMatch {
  offset: number
  length: number
}

/** 预留大文件后端搜索回调 */
export type BinarySearchProvider = (query: BinarySearchQuery) => Promise<BinarySearchMatch[]>

export type BinaryBytesPerLineMode = 'auto' | 8 | 16
export type BinaryEndianness = 'le' | 'be'
export type BinaryEditRegion = 'hex' | 'ascii'
export type BinarySideTab = 'inspector' | 'bookmarks' | 'checksum'

export interface BinaryEditorProps {
  modelValue?: Uint8Array | null
  source?: BinaryDataSource | null
  readonly?: boolean
  bytesPerLine?: BinaryBytesPerLineMode
  showMinimap?: boolean
  showInspector?: boolean
  showToolbar?: boolean
  showStatusBar?: boolean
  highlights?: BinaryHighlightRange[]
  bookmarks?: BinaryBookmark[]
  hashProvider?: BinaryHashProvider | null
  searchProvider?: BinarySearchProvider | null
  maxHistory?: number
  emptyText?: string
  fill?: boolean
}

export interface InspectorEntry {
  key: string
  labelKey: string
  value: string
  byteLength: number
  available: boolean
}
