import { describe, expect, it } from 'vitest'
import {
  formatBytesAsHex,
  parseHexInput,
  parseOffsetInput,
  parseReplaceBytes,
  searchBinaryBytes
} from '@/components/ui/display/binary/binarySearch'

describe('binarySearch 工具函数', () => {
  it('解析 Hex 输入与格式化字节序列', () => {
    expect(Array.from(parseHexInput('4d 5a 90')!)).toEqual([0x4d, 0x5a, 0x90])
    expect(Array.from(parseHexInput('0xDE,0xAD')!)).toEqual([0xde, 0xad])
    expect(parseHexInput('GG')).toBeNull()
    expect(parseHexInput('4d5')).toBeNull()
    expect(formatBytesAsHex(new Uint8Array([0x0a, 0xff, 0x00]))).toBe('0A FF 00')
  })

  it('跨行搜索 Hex 与 Text（含大小写选项）', () => {
    const data = new TextEncoder().encode('0123456789ABCDEFHello world hello')
    const hexHits = searchBinaryBytes(data, { mode: 'hex', pattern: '45 46 48 65' })
    expect(hexHits).toEqual([{ offset: 14, length: 4 }])

    const textInsensitive = searchBinaryBytes(data, { mode: 'text', pattern: 'HELLO', caseSensitive: false })
    expect(textInsensitive).toEqual([
      { offset: 16, length: 5 },
      { offset: 28, length: 5 }
    ])

    const textSensitive = searchBinaryBytes(data, { mode: 'text', pattern: 'Hello', caseSensitive: true })
    expect(textSensitive).toEqual([{ offset: 16, length: 5 }])
  })

  it('解析偏移地址输入并检查范围', () => {
    expect(parseOffsetInput('0x10', 64)).toBe(16)
    expect(parseOffsetInput('16', 64)).toBe(16)
    expect(parseOffsetInput('1A', 64)).toBe(0x1a)
    expect(parseOffsetInput('0x40', 64)).toBeNull()
    expect(parseOffsetInput('-1', 64)).toBeNull()
    expect(parseOffsetInput('', 64)).toBeNull()
  })

  it('解析替换输入字节', () => {
    expect(Array.from(parseReplaceBytes('hex', 'AA BB')!)).toEqual([0xaa, 0xbb])
    expect(Array.from(parseReplaceBytes('text', 'Hi')!)).toEqual([0x48, 0x69])
    expect(parseReplaceBytes('hex', 'ZZ')).toBeNull()
  })
})
