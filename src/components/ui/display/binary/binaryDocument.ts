import type {
  BinaryChangeEvent,
  BinaryChangePatch,
  BinaryDataSource,
  BinaryDocument
} from './binaryTypes'

function clampSliceRange(total: number, offset: number, length: number): { start: number; count: number } {
  if (total <= 0 || length <= 0) return { start: 0, count: 0 }
  const start = Math.max(0, Math.min(total, Math.floor(offset)))
  const count = Math.max(0, Math.min(total - start, Math.floor(length)))
  return { start, count }
}

function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

/** 内存文档实现：定长覆写模型，不改变文件字节长度 */
export class MemoryBinaryDocument implements BinaryDocument {
  private buffer: Uint8Array
  private listeners = new Set<(event: BinaryChangeEvent) => void>()

  constructor(initial?: Uint8Array | null) {
    this.buffer = initial ? new Uint8Array(initial) : new Uint8Array(0)
  }

  size(): number {
    return this.buffer.length
  }

  read(offset: number, length: number): Uint8Array {
    const { start, count } = clampSliceRange(this.buffer.length, offset, length)
    if (count === 0) return new Uint8Array(0)
    return this.buffer.slice(start, start + count)
  }

  async readAsync(offset: number, length: number): Promise<Uint8Array> {
    return this.read(offset, length)
  }

  write(
    offset: number,
    bytes: Uint8Array,
    source: BinaryChangeEvent['source'] = 'edit'
  ): BinaryChangePatch | null {
    const patches = this.writeBatch([{ offset, bytes }], source)
    return patches[0] ?? null
  }

  writeBatch(
    entries: Array<{ offset: number; bytes: Uint8Array }>,
    source: BinaryChangeEvent['source'] = 'edit'
  ): BinaryChangePatch[] {
    const patches: BinaryChangePatch[] = []
    for (const entry of entries) {
      const { start, count } = clampSliceRange(this.buffer.length, entry.offset, entry.bytes.length)
      if (count === 0) continue
      const nextSlice = entry.bytes.slice(0, count)
      const oldSlice = this.buffer.slice(start, start + count)
      if (bytesEqual(oldSlice, nextSlice)) continue
      this.buffer.set(nextSlice, start)
      patches.push({ offset: start, oldBytes: oldSlice, newBytes: nextSlice })
    }
    if (patches.length > 0) {
      const event: BinaryChangeEvent = { patches, source }
      this.listeners.forEach((listener) => listener(event))
    }
    return patches
  }

  replaceBuffer(next: Uint8Array | null | undefined): void {
    this.buffer = next ? new Uint8Array(next) : new Uint8Array(0)
  }

  toUint8Array(): Uint8Array {
    return this.buffer.slice()
  }

  onChange(listener: (event: BinaryChangeEvent) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}

/** 未加载页返回空切片，避免把待加载数据误当成真实零字节编辑。 */
export class SourceBinaryDocument implements BinaryDocument {
  private readonly source: BinaryDataSource
  private readonly pageSize: number
  private readonly pages = new Map<number, Uint8Array>()
  private readonly pendingPages = new Map<number, Promise<void>>()
  private readonly pageErrors = new Map<number, unknown>()
  private readonly listeners = new Set<(event: BinaryChangeEvent) => void>()

  constructor(source: BinaryDataSource, pageSize = 4096) {
    this.source = source
    this.pageSize = Math.max(256, pageSize)
  }

  size(): number {
    return Math.max(0, Math.floor(this.source.size()))
  }

  private getOrSyncLoadPage(pageIndex: number): Uint8Array | null {
    const cached = this.pages.get(pageIndex)
    if (cached) return cached
    if (this.pendingPages.has(pageIndex) || this.pageErrors.has(pageIndex)) return null
    const offset = pageIndex * this.pageSize
    const len = Math.min(this.pageSize, this.size() - offset)
    if (len <= 0) return null
    const result = this.source.read(offset, len)
    if (result instanceof Uint8Array) {
      const copy = new Uint8Array(result)
      this.pages.set(pageIndex, copy)
      return copy
    }
    const pending = Promise.resolve(result).then((bytes) => {
      this.pages.set(pageIndex, new Uint8Array(bytes))
      this.listeners.forEach((listener) => listener({ source: 'external', patches: [] }))
    }).catch((error) => {
      this.pageErrors.set(pageIndex, error)
    }).finally(() => {
      this.pendingPages.delete(pageIndex)
    })
    this.pendingPages.set(pageIndex, pending)
    return null
  }

  read(offset: number, length: number): Uint8Array {
    const { start, count } = clampSliceRange(this.size(), offset, length)
    const out = new Uint8Array(count)
    if (count === 0) return out
    let pos = 0
    let ready = true
    while (pos < count) {
      const abs = start + pos
      const pageIndex = Math.floor(abs / this.pageSize)
      const inPage = abs % this.pageSize
      const take = Math.min(count - pos, this.pageSize - inPage)
      const page = this.getOrSyncLoadPage(pageIndex)
      if (page) {
        out.set(page.subarray(inPage, Math.min(page.length, inPage + take)), pos)
      } else {
        ready = false
      }
      pos += take
    }
    return ready ? out : new Uint8Array(0)
  }

  async readAsync(offset: number, length: number): Promise<Uint8Array> {
    const { start, count } = clampSliceRange(this.size(), offset, length)
    if (count === 0) return new Uint8Array(0)
    const firstPage = Math.floor(start / this.pageSize)
    const lastPage = Math.floor((start + count - 1) / this.pageSize)
    for (let p = firstPage; p <= lastPage; p++) {
      this.getOrSyncLoadPage(p)
      await this.pendingPages.get(p)
      if (this.pageErrors.has(p)) throw this.pageErrors.get(p)
    }
    return this.read(start, count)
  }

  write(
    offset: number,
    bytes: Uint8Array,
    source: BinaryChangeEvent['source'] = 'edit'
  ): BinaryChangePatch | null {
    return this.writeBatch([{ offset, bytes }], source)[0] ?? null
  }

  writeBatch(
    entries: Array<{ offset: number; bytes: Uint8Array }>,
    source: BinaryChangeEvent['source'] = 'edit'
  ): BinaryChangePatch[] {
    for (const entry of entries) {
      const { start, count } = clampSliceRange(this.size(), entry.offset, entry.bytes.length)
      if (count > 0 && this.read(start, count).length !== count) return []
    }
    const patches: BinaryChangePatch[] = []
    for (const entry of entries) {
      const { start, count } = clampSliceRange(this.size(), entry.offset, entry.bytes.length)
      if (count === 0) continue
      const oldBytes = this.read(start, count)
      const newBytes = entry.bytes.slice(0, count)
      if (bytesEqual(oldBytes, newBytes)) continue
      let pos = 0
      while (pos < count) {
        const abs = start + pos
        const pageIndex = Math.floor(abs / this.pageSize)
        const inPage = abs % this.pageSize
        const take = Math.min(count - pos, this.pageSize - inPage)
        let page = this.getOrSyncLoadPage(pageIndex)
        if (!page) {
          const pageOffset = pageIndex * this.pageSize
          page = new Uint8Array(Math.min(this.pageSize, this.size() - pageOffset))
          this.pages.set(pageIndex, page)
        }
        page.set(newBytes.subarray(pos, pos + take), inPage)
        pos += take
      }
      void this.source.write?.(start, newBytes)
      patches.push({ offset: start, oldBytes, newBytes })
    }
    if (patches.length > 0) {
      const event: BinaryChangeEvent = { patches, source }
      this.listeners.forEach((listener) => listener(event))
    }
    return patches
  }

  toUint8Array(): Uint8Array {
    return this.read(0, this.size())
  }

  onChange(listener: (event: BinaryChangeEvent) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}

export function createMemoryDocument(bytes?: Uint8Array | null): MemoryBinaryDocument {
  return new MemoryBinaryDocument(bytes)
}

export function createSourceDocument(source: BinaryDataSource, pageSize?: number): SourceBinaryDocument {
  return new SourceBinaryDocument(source, pageSize)
}

export interface BinaryHistoryEntry {
  patches: BinaryChangePatch[]
  cursorBefore: number
  cursorAfter: number
}

/** 二进制定长覆写撤销/重做栈 */
export class BinaryUndoStack {
  private undoList: BinaryHistoryEntry[] = []
  private redoList: BinaryHistoryEntry[] = []
  private maxEntries: number

  constructor(maxEntries = 200) {
    this.maxEntries = Math.max(1, maxEntries)
  }

  setLimit(limit: number): void {
    this.maxEntries = Math.max(1, limit)
    if (this.undoList.length > this.maxEntries) {
      this.undoList = this.undoList.slice(this.undoList.length - this.maxEntries)
    }
  }

  push(entry: BinaryHistoryEntry): void {
    if (!entry.patches.length) return
    this.undoList.push(entry)
    if (this.undoList.length > this.maxEntries) {
      this.undoList.shift()
    }
    this.redoList = []
  }

  canUndo(): boolean {
    return this.undoList.length > 0
  }

  canRedo(): boolean {
    return this.redoList.length > 0
  }

  undo(doc: BinaryDocument): BinaryHistoryEntry | null {
    const entry = this.undoList.pop()
    if (!entry) return null
    const reversed = [...entry.patches]
      .reverse()
      .map((p) => ({ offset: p.offset, bytes: p.oldBytes }))
    doc.writeBatch(reversed, 'undo')
    this.redoList.push(entry)
    return entry
  }

  redo(doc: BinaryDocument): BinaryHistoryEntry | null {
    const entry = this.redoList.pop()
    if (!entry) return null
    const forward = entry.patches.map((p) => ({ offset: p.offset, bytes: p.newBytes }))
    doc.writeBatch(forward, 'redo')
    this.undoList.push(entry)
    return entry
  }

  clear(): void {
    this.undoList = []
    this.redoList = []
  }
}
