import { describe, expect, it, vi } from 'vitest'
import {
  BinaryUndoStack,
  MemoryBinaryDocument,
  SourceBinaryDocument,
  createMemoryDocument,
  createSourceDocument
} from '@/components/ui/display/binary/binaryDocument'
import type { BinaryDataSource } from '@/components/ui/display/binary/binaryTypes'

describe('MemoryBinaryDocument', () => {
  it('拷贝初始化字节并按定长读写', async () => {
    const raw = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03])
    const doc = createMemoryDocument(raw)
    raw[0] = 0xff

    expect(doc.size()).toBe(5)
    expect(Array.from(doc.read(0, 5))).toEqual([0x4d, 0x5a, 0x90, 0x00, 0x03])
    expect(Array.from(await doc.readAsync(1, 3))).toEqual([0x5a, 0x90, 0x00])
    expect(Array.from(doc.read(3, 10))).toEqual([0x00, 0x03])
    expect(Array.from(doc.read(10, 2))).toEqual([])
  })

  it('覆写时严格截断不改变长度，且无变化时不发事件', () => {
    const doc = new MemoryBinaryDocument(new Uint8Array([0x10, 0x20, 0x30]))
    const onChange = vi.fn()
    doc.onChange(onChange)

    const noop = doc.write(0, new Uint8Array([0x10, 0x20]))
    expect(noop).toBeNull()
    expect(onChange).not.toHaveBeenCalled()

    const patch = doc.write(1, new Uint8Array([0xaa, 0xbb, 0xcc, 0xdd]))
    expect(doc.size()).toBe(3)
    expect(Array.from(doc.toUint8Array())).toEqual([0x10, 0xaa, 0xbb])
    expect(patch).not.toBeNull()
    expect(patch?.offset).toBe(1)
    expect(Array.from(patch!.oldBytes)).toEqual([0x20, 0x30])
    expect(Array.from(patch!.newBytes)).toEqual([0xaa, 0xbb])
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0].source).toBe('edit')
  })

  it('支持批量写入与撤销/重做栈', () => {
    const doc = new MemoryBinaryDocument(new Uint8Array([1, 2, 3, 4]))
    const stack = new BinaryUndoStack(2)

    const p1 = doc.writeBatch([
      { offset: 0, bytes: new Uint8Array([10]) },
      { offset: 2, bytes: new Uint8Array([30]) }
    ])
    stack.push({ patches: p1, cursorBefore: 0, cursorAfter: 2 })
    expect(Array.from(doc.toUint8Array())).toEqual([10, 2, 30, 4])

    const p2 = doc.writeBatch([{ offset: 1, bytes: new Uint8Array([20]) }])
    stack.push({ patches: p2, cursorBefore: 2, cursorAfter: 1 })
    const p3 = doc.writeBatch([{ offset: 3, bytes: new Uint8Array([40]) }])
    stack.push({ patches: p3, cursorBefore: 1, cursorAfter: 3 })

    expect(stack.canUndo()).toBe(true)
    const u1 = stack.undo(doc)
    expect(u1?.cursorBefore).toBe(1)
    expect(Array.from(doc.toUint8Array())).toEqual([10, 20, 30, 4])

    const u2 = stack.undo(doc)
    expect(u2?.cursorBefore).toBe(2)
    expect(Array.from(doc.toUint8Array())).toEqual([10, 2, 30, 4])
    expect(stack.canUndo()).toBe(false)
    expect(stack.canRedo()).toBe(true)

    stack.redo(doc)
    expect(Array.from(doc.toUint8Array())).toEqual([10, 20, 30, 4])

    const p4 = doc.writeBatch([{ offset: 0, bytes: new Uint8Array([99]) }])
    stack.push({ patches: p4, cursorBefore: 0, cursorAfter: 0 })
    expect(stack.canRedo()).toBe(false)
  })
})

describe('SourceBinaryDocument', () => {
  it('异步页读取去重，加载后通知视图，加载前不覆写真实数据', async () => {
    let finish!: (bytes: Uint8Array) => void
    const read = vi.fn(() => new Promise<Uint8Array>((resolve) => { finish = resolve }))
    const write = vi.fn()
    const doc = createSourceDocument({ size: () => 4, read, write })
    const onChange = vi.fn()
    doc.onChange(onChange)
    expect(doc.read(0, 4)).toHaveLength(0)
    expect(doc.read(1, 2)).toHaveLength(0)
    expect(doc.write(1, new Uint8Array([99]))).toBeNull()
    expect(write).not.toHaveBeenCalled()
    const pending = doc.readAsync(0, 4)
    expect(read).toHaveBeenCalledTimes(1)
    finish(new Uint8Array([1, 2, 3, 4]))
    expect(Array.from(await pending)).toEqual([1, 2, 3, 4])
    expect(onChange).toHaveBeenCalledWith({ source: 'external', patches: [] })
    doc.write(1, new Uint8Array([99]))
    expect(Array.from(doc.read(0, 4))).toEqual([1, 99, 3, 4])
    expect(write).toHaveBeenCalledTimes(1)
  })

  it('异步读取失败可由调用方捕获，不重复请求失败页', async () => {
    const read = vi.fn(async () => { throw new Error('read failed') })
    const doc = createSourceDocument({ size: () => 4, read })
    await expect(doc.readAsync(0, 4)).rejects.toThrow('read failed')
    expect(doc.read(0, 4)).toHaveLength(0)
    expect(read).toHaveBeenCalledTimes(1)
  })

  it('适配自定义 BinaryDataSource 并叠加覆写补丁且同步通知 source.write', async () => {
    const backing = new Uint8Array([0x01, 0x02, 0x03, 0x04, 0x05, 0x06])
    const writeSpy = vi.fn((offset: number, bytes: Uint8Array) => {
      backing.set(bytes, offset)
    })
    const source: BinaryDataSource = {
      size: () => backing.length,
      read: (offset, length) => backing.slice(offset, offset + length),
      write: writeSpy
    }

    const doc = createSourceDocument(source)
    expect(doc).toBeInstanceOf(SourceBinaryDocument)
    expect(doc.size()).toBe(6)
    expect(Array.from(doc.read(1, 3))).toEqual([0x02, 0x03, 0x04])

    doc.write(2, new Uint8Array([0xde, 0xad]))
    expect(writeSpy).toHaveBeenCalledTimes(1)
    expect(Array.from(doc.read(0, 6))).toEqual([0x01, 0x02, 0xde, 0xad, 0x05, 0x06])
    expect(Array.from(await doc.readAsync(2, 2))).toEqual([0xde, 0xad])
  })
})
