import { describe, expect, it } from 'vitest'
import { inspectBytes } from '@/components/ui/display/binary/binaryInspector'

describe('inspectBytes (Data Inspector)', () => {
  it('正确解析小端（LE）和大端（BE）整数、浮点、二进制、时间与文本', () => {
    const bytes = new Uint8Array([0x41, 0x42, 0x00, 0x00, 0x00, 0x00, 0x80, 0x3f])
    const le = Object.fromEntries(inspectBytes(bytes, 'le').map((e) => [e.key, e]))
    const be = Object.fromEntries(inspectBytes(bytes, 'be').map((e) => [e.key, e]))

    expect(le.binary.value).toBe('01000001')
    expect(le.char.value).toBe("'A'")
    expect(le.int8.value).toBe('65')
    expect(le.uint8.value).toBe('65')
    expect(le.uint16.value).toBe(String(0x4241))
    expect(be.uint16.value).toBe(String(0x4142))
    expect(le.uint32.value).toBe(String(0x00004241))
    expect(be.uint32.value).toBe(String(0x41420000))
    expect(le.uint64.available).toBe(true)
    expect(le.float32.available).toBe(true)
    expect(le.float64.available).toBe(true)
    expect(le.unixTime.value).toContain('1970-01-01')
    expect(le.utf8.value).toBe('"AB"')
  })

  it('解析 IEEE 754 Float32（1.0）与有符号负数', () => {
    const floatOneLe = new Uint8Array([0x00, 0x00, 0x80, 0x3f])
    const le = Object.fromEntries(inspectBytes(floatOneLe, 'le').map((e) => [e.key, e]))
    expect(le.float32.value).toBe('1')

    const negByte = new Uint8Array([0xff, 0xff])
    const negLe = Object.fromEntries(inspectBytes(negByte, 'le').map((e) => [e.key, e]))
    expect(negLe.int8.value).toBe('-1')
    expect(negLe.uint8.value).toBe('255')
    expect(negLe.int16.value).toBe('-1')
    expect(negLe.uint16.value).toBe('65535')
  })

  it('剩余字节不足时宽类型标记为 unavailable 并显示破折号', () => {
    const short = new Uint8Array([0x7f])
    const entries = Object.fromEntries(inspectBytes(short, 'le').map((e) => [e.key, e]))
    expect(entries.uint8.available).toBe(true)
    expect(entries.uint16.available).toBe(false)
    expect(entries.uint16.value).toBe('—')
    expect(entries.uint32.available).toBe(false)
    expect(entries.uint64.available).toBe(false)
    expect(entries.float32.available).toBe(false)
    expect(entries.float64.available).toBe(false)
    expect(entries.utf16.available).toBe(false)

    const empty = Object.fromEntries(inspectBytes(new Uint8Array(0), 'le').map((e) => [e.key, e]))
    expect(empty.binary.available).toBe(false)
    expect(empty.utf8.available).toBe(false)
  })
})
