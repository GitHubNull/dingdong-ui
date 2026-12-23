// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { encodeQr } from '@/components/ui/form/codeEditor/qr'

const HELLO_ROWS = [
  '111111100110001111111',
  '100000101100001000001',
  '101110100101101011101',
  '101110100011001011101',
  '101110101100101011101',
  '100000100000101000001',
  '111111101010101111111',
  '000000000011100000000',
  '101010100101000010010',
  '001011000010001000011',
  '010100101110100011111',
  '110010000000001000010',
  '011010110010101010000',
  '000000001111010100111',
  '111111100011011100111',
  '100000100011110110000',
  '101110101011011100011',
  '101110100100001100110',
  '101110101110100010101',
  '100000100100001010010',
  '111111101110101100011'
]

function toRows(matrix: boolean[][]): string[] {
  return matrix.map(row => row.map(cell => (cell ? '1' : '0')).join(''))
}

describe('QR code encoder', () => {
  it('matches the reference matrix for a short byte payload', () => {
    const result = encodeQr('hello')
    expect(result.version).toBe(1)
    expect(result.size).toBe(21)
    expect(toRows(result.modules)).toEqual(HELLO_ROWS)
  })

  it('chooses versions by byte capacity for ASCII, unicode and long payloads', () => {
    expect(encodeQr('中文测试 🚀 ABC').version).toBe(2)
    expect(encodeQr('A'.repeat(120)).version).toBe(7)
    const long = encodeQr('A'.repeat(256))
    expect(long.version).toBe(12)
    expect(long.size).toBe(65)
    expect(long.modules.length).toBe(65)
    expect(long.modules[0].length).toBe(65)
    expect(encodeQr('A'.repeat(256))).toEqual(long)
  })

  it('draws finder patterns and format dark module and rejects oversized input', () => {
    const result = encodeQr('hello')
    expect(result.modules[0][0]).toBe(true)
    expect(result.modules[0][6]).toBe(true)
    expect(result.modules[1][1]).toBe(false)
    expect(result.modules[3][3]).toBe(true)
    expect(result.modules[result.size - 8][8]).toBe(true)
    expect(() => encodeQr('x'.repeat(3000))).toThrow('QR data too long')
  })
})
