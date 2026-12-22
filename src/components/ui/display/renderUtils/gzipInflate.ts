/**
 * 自包含纯 TS gzip / DEFLATE 解压（RFC 1951 / RFC 1952），零第三方依赖。
 * 仅服务渲染视图对响应体的同步解压；不校验 CRC，解码失败抛错由调用方降级提示。
 */

const LENGTH_BASE = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131,
  163, 195, 227, 258
]
const LENGTH_EXTRA = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0
]
const DIST_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537,
  2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577
]
const DIST_EXTRA = [
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13
]
const CODE_LENGTH_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]
const MAX_BITS = 15

class BitReader {
  private readonly data: Uint8Array
  private pos: number
  private bitBuf = 0
  private bitCnt = 0

  constructor(data: Uint8Array, start = 0) {
    this.data = data
    this.pos = start
  }

  bits(count: number): number {
    if (count === 0) return 0
    while (this.bitCnt < count) {
      if (this.pos >= this.data.length) throw new Error('unexpected end of deflate stream')
      this.bitBuf |= this.data[this.pos++] << this.bitCnt
      this.bitCnt += 8
    }
    const value = this.bitBuf & ((1 << count) - 1)
    this.bitBuf >>>= count
    this.bitCnt -= count
    return value
  }

  alignToByte(): void {
    this.bitBuf = 0
    this.bitCnt = 0
  }

  byte(): number {
    if (this.pos >= this.data.length) throw new Error('unexpected end of deflate stream')
    return this.data[this.pos++]
  }
}

interface HuffmanTree {
  counts: Int32Array
  symbols: Int32Array
}

function buildHuffman(lengths: Uint8Array): HuffmanTree {
  const counts = new Int32Array(MAX_BITS + 1)
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i]
    if (len < 0 || len > MAX_BITS) throw new Error('invalid huffman code length')
    if (len > 0) counts[len]++
  }
  let left = 1
  for (let len = 1; len <= MAX_BITS; len++) {
    left <<= 1
    left -= counts[len]
    if (left < 0) throw new Error('oversubscribed huffman tree')
  }
  const offsets = new Int32Array(MAX_BITS + 1)
  let total = 0
  for (let len = 1; len <= MAX_BITS; len++) {
    offsets[len] = total
    total += counts[len]
  }
  const symbols = new Int32Array(total)
  for (let sym = 0; sym < lengths.length; sym++) {
    const len = lengths[sym]
    if (len > 0) symbols[offsets[len]++] = sym
  }
  return { counts, symbols }
}

function decodeSymbol(reader: BitReader, tree: HuffmanTree): number {
  let code = 0
  let first = 0
  let index = 0
  for (let len = 1; len <= MAX_BITS; len++) {
    code |= reader.bits(1)
    const count = tree.counts[len]
    if (code - count < first) return tree.symbols[index + (code - first)]
    index += count
    first = (first + count) << 1
    code <<= 1
  }
  throw new Error('invalid huffman code')
}

let fixedLitTree: HuffmanTree | null = null
let fixedDistTree: HuffmanTree | null = null

function getFixedTrees(): [HuffmanTree, HuffmanTree] {
  if (!fixedLitTree || !fixedDistTree) {
    const litLengths = new Uint8Array(288)
    litLengths.fill(8, 0, 144)
    litLengths.fill(9, 144, 256)
    litLengths.fill(7, 256, 280)
    litLengths.fill(8, 280, 288)
    fixedLitTree = buildHuffman(litLengths)
    fixedDistTree = buildHuffman(new Uint8Array(32).fill(5))
  }
  return [fixedLitTree, fixedDistTree]
}

function readDynamicTrees(reader: BitReader): [HuffmanTree, HuffmanTree] {
  const hlit = reader.bits(5) + 257
  const hdist = reader.bits(5) + 1
  const hclen = reader.bits(4) + 4
  const codeLengths = new Uint8Array(19)
  for (let i = 0; i < hclen; i++) {
    codeLengths[CODE_LENGTH_ORDER[i]] = reader.bits(3)
  }
  const codeTree = buildHuffman(codeLengths)
  const lengths = new Uint8Array(hlit + hdist)
  let index = 0
  while (index < lengths.length) {
    const sym = decodeSymbol(reader, codeTree)
    if (sym < 16) {
      lengths[index++] = sym
      continue
    }
    let repeat = 0
    let value = 0
    if (sym === 16) {
      if (index === 0) throw new Error('repeat code with no previous length')
      value = lengths[index - 1]
      repeat = 3 + reader.bits(2)
    } else if (sym === 17) {
      repeat = 3 + reader.bits(3)
    } else if (sym === 18) {
      repeat = 11 + reader.bits(7)
    } else {
      throw new Error('invalid code length symbol')
    }
    if (index + repeat > lengths.length) throw new Error('code lengths overflow')
    for (let r = 0; r < repeat; r++) lengths[index++] = value
  }
  return [
    buildHuffman(lengths.subarray(0, hlit)),
    buildHuffman(lengths.subarray(hlit))
  ]
}

/** 解压原始 DEFLATE 流（从 start 字节开始）。 */
export function inflateRaw(data: Uint8Array, start = 0): Uint8Array {
  const reader = new BitReader(data, start)
  const out: number[] = []
  let final = 0
  while (!final) {
    final = reader.bits(1)
    const type = reader.bits(2)
    if (type === 0) {
      reader.alignToByte()
      const len = reader.bits(16)
      const nlen = reader.bits(16)
      if ((len ^ 0xffff) !== nlen) throw new Error('invalid stored block length')
      for (let i = 0; i < len; i++) out.push(reader.byte())
      continue
    }
    let litTree: HuffmanTree
    let distTree: HuffmanTree
    if (type === 1) {
      ;[litTree, distTree] = getFixedTrees()
    } else if (type === 2) {
      ;[litTree, distTree] = readDynamicTrees(reader)
    } else {
      throw new Error('invalid deflate block type')
    }
    for (;;) {
      const sym = decodeSymbol(reader, litTree)
      if (sym < 256) {
        out.push(sym)
        continue
      }
      if (sym === 256) break
      if (sym > 285) throw new Error('invalid length symbol')
      const lenIdx = sym - 257
      const len = LENGTH_BASE[lenIdx] + reader.bits(LENGTH_EXTRA[lenIdx])
      const distSym = decodeSymbol(reader, distTree)
      if (distSym > 29) throw new Error('invalid distance symbol')
      const dist = DIST_BASE[distSym] + reader.bits(DIST_EXTRA[distSym])
      if (dist > out.length) throw new Error('distance too far back')
      for (let k = 0; k < len; k++) out.push(out[out.length - dist])
    }
  }
  return Uint8Array.from(out)
}

/** 解开 gzip 容器并返回原始字节。 */
export function inflateGzip(bytes: Uint8Array): Uint8Array {
  if (bytes.length < 18) throw new Error('gzip stream too short')
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) throw new Error('invalid gzip magic')
  if (bytes[2] !== 8) throw new Error('unsupported gzip compression method')
  const flags = bytes[3]
  let pos = 10
  // FEXTRA
  if (flags & 0x04) {
    if (pos + 2 > bytes.length) throw new Error('truncated gzip header')
    const extraLen = bytes[pos] | (bytes[pos + 1] << 8)
    pos += 2 + extraLen
  }
  // FNAME / FCOMMENT（零结尾）
  for (const flag of [0x08, 0x10]) {
    if (flags & flag) {
      while (pos < bytes.length && bytes[pos] !== 0) pos++
      pos++
    }
  }
  // FHCRC
  if (flags & 0x02) pos += 2
  if (pos > bytes.length) throw new Error('truncated gzip header')
  return inflateRaw(bytes, pos)
}

/** gzip 字节 → UTF-8 文本。 */
export function gunzipToText(bytes: Uint8Array): string {
  const inflated = inflateGzip(bytes)
  return new TextDecoder('utf-8', { fatal: false }).decode(inflated)
}
