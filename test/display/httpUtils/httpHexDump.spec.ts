// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { buildHexDump, toBytes } from '@/components/ui/display/httpUtils/httpHexDump'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('httpHexDump', () => {
  it('toBytes 对字符串做 UTF-8 编码', () => {
    expect(Array.from(toBytes('A'))).toEqual([0x41])
    // 中文三字节
    expect(toBytes('中').length).toBe(3)
  })

  it('toBytes 对 Uint8Array 原样返回', () => {
    const bytes = new Uint8Array([1, 2, 3])
    expect(toBytes(bytes)).toBe(bytes)
  })

  it('buildHexDump 每行 16 字节：offset/hex/ascii 三列正确', () => {
    const rows = buildHexDump('Hello, World!')
    expect(rows).toHaveLength(1)
    expect(rows[0].offset).toBe('00000000')
    expect(rows[0].hex[0]).toBe('48')
    expect(rows[0].hex[6]).toBe('20')
    expect(rows[0].ascii).toBe('Hello, World!')
  })

  it('多行 offset 递增，不足 16 字节的末行 hex 长度正确', () => {
    const rows = buildHexDump(new Uint8Array(20).fill(0x41))
    expect(rows).toHaveLength(2)
    expect(rows[1].offset).toBe('00000010')
    expect(rows[1].hex).toHaveLength(4)
    expect(rows[1].ascii).toBe('AAAA')
  })

  it('不可打印字节在 ascii 列显示为 .', () => {
    const rows = buildHexDump(new Uint8Array([0x00, 0x1f, 0x41, 0x7f]))
    expect(rows[0].ascii).toBe('..A.')
  })

  it('空输入返回空行列表', () => {
    expect(buildHexDump('')).toEqual([])
  })
})
