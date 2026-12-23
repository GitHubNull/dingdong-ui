import { QR_RS_BLOCKS_M } from './qrTables'

export interface QrMatrix {
  version: number
  size: number
  modules: boolean[][]
}

interface BlockInfo {
  total: number
  data: number
}

function getBlocks(version: number): BlockInfo[] {
  const row = QR_RS_BLOCKS_M[version - 1]
  const blocks: BlockInfo[] = []
  const pushGroup = (count: number, total: number, data: number): void => {
    for (let i = 0; i < count; i++) blocks.push({ total, data })
  }
  pushGroup(row[0], row[1], row[2])
  if (row.length > 3) pushGroup(row[3], row[4], row[5])
  return blocks
}

function getNumDataCodewords(version: number): number {
  return getBlocks(version).reduce((sum, block) => sum + block.data, 0)
}

function getAlignmentPositions(version: number): number[] {
  if (version === 1) return []
  const numAlign = Math.floor(version / 7) + 2
  const size = version * 4 + 17
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (numAlign * 2 - 2)) * 2
  const result = [6]
  for (let pos = size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos)
  return result
}

function gfMul(x: number, y: number): number {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z & 0xff
}

function rsDivisor(degree: number): number[] {
  const result = new Array<number>(degree - 1).fill(0)
  result.push(1)
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMul(result[j], root)
      if (j + 1 < result.length) result[j] ^= result[j + 1]
    }
    root = gfMul(root, 0x02)
  }
  return result
}

function rsRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0)
  for (const byte of data) {
    const factor = byte ^ (result.shift() as number)
    result.push(0)
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], factor)
  }
  return result
}

function bchRemainder(data: number, generator: number, degree: number, dataBits: number): number {
  let rem = data << degree
  for (let i = dataBits + degree - 1; i >= degree; i--) {
    if ((rem >>> i) & 1) rem ^= generator << (i - degree)
  }
  return rem
}

function createBytes(version: number, bytes: number[]): number[] {
  const capacity = getNumDataCodewords(version)
  const bits: number[] = []
  const appendBits = (value: number, length: number): void => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1)
  }
  appendBits(0b0100, 4)
  appendBits(bytes.length, version <= 9 ? 8 : 16)
  for (const byte of bytes) appendBits(byte, 8)
  const capacityBits = capacity * 8
  const terminator = Math.min(4, capacityBits - bits.length)
  appendBits(0, terminator)
  while (bits.length % 8 !== 0) bits.push(0)
  const data: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let value = 0
    for (let j = 0; j < 8; j++) value = (value << 1) | bits[i + j]
    data.push(value)
  }
  for (let pad = 0xec; data.length < capacity; pad ^= 0xec ^ 0x11) data.push(pad)
  return data
}

function addEccAndInterleave(version: number, data: number[]): number[] {
  const blocks = getBlocks(version)
  const blockData: number[][] = []
  const blockEcc: number[][] = []
  let dataOffset = 0
  let maxEccLen = 0
  for (const block of blocks) {
    const chunk = data.slice(dataOffset, dataOffset + block.data)
    dataOffset += block.data
    const eccLen = block.total - block.data
    maxEccLen = Math.max(maxEccLen, eccLen)
    blockData.push(chunk)
    blockEcc.push(rsRemainder(chunk, rsDivisor(eccLen)))
  }
  const result: number[] = []
  const maxDataLen = Math.max(...blockData.map(block => block.length))
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of blockData) {
      if (i < block.length) result.push(block[i])
    }
  }
  for (let i = 0; i < maxEccLen; i++) {
    for (const block of blockEcc) {
      if (i < block.length) result.push(block[i])
    }
  }
  return result
}

function bitAt(value: number, index: number): boolean {
  return ((value >>> index) & 1) !== 0
}

function maskCondition(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0
    case 1:
      return y % 2 === 0
    case 2:
      return x % 3 === 0
    case 3:
      return (x + y) % 3 === 0
    case 4:
      return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  }
}

class QrBuilder {
  size: number
  modules: boolean[][]
  isFunction: boolean[][]

  constructor(public version: number) {
    this.size = version * 4 + 17
    this.modules = Array.from({ length: this.size }, () => new Array<boolean>(this.size).fill(false))
    this.isFunction = Array.from({ length: this.size }, () => new Array<boolean>(this.size).fill(false))
  }

  setFunction(x: number, y: number, dark: boolean): void {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return
    this.modules[y][x] = dark
    this.isFunction[y][x] = true
  }

  drawFunctionPatterns(): void {
    for (let i = 0; i < this.size; i++) {
      this.setFunction(6, i, i % 2 === 0)
      this.setFunction(i, 6, i % 2 === 0)
    }
    this.drawFinder(3, 3)
    this.drawFinder(this.size - 4, 3)
    this.drawFinder(3, this.size - 4)
    const positions = getAlignmentPositions(this.version)
    for (let i = 0; i < positions.length; i++) {
      for (let j = 0; j < positions.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === positions.length - 1) || (i === positions.length - 1 && j === 0)) continue
        this.drawAlignment(positions[i], positions[j])
      }
    }
    this.drawFormatBits(0)
    this.drawVersion()
  }

  drawFinder(cx: number, cy: number): void {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        this.setFunction(cx + dx, cy + dy, dist !== 2 && dist !== 4)
      }
    }
  }

  drawAlignment(cx: number, cy: number): void {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        this.setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
      }
    }
  }

  drawFormatBits(mask: number): void {
    const data = mask
    const bits = ((data << 10) | bchRemainder(data, 0x537, 10, 5)) ^ 0x5412
    for (let i = 0; i <= 5; i++) this.setFunction(8, i, bitAt(bits, i))
    this.setFunction(8, 7, bitAt(bits, 6))
    this.setFunction(8, 8, bitAt(bits, 7))
    this.setFunction(7, 8, bitAt(bits, 8))
    for (let i = 9; i < 15; i++) this.setFunction(14 - i, 8, bitAt(bits, i))
    for (let i = 0; i < 8; i++) this.setFunction(this.size - 1 - i, 8, bitAt(bits, i))
    for (let i = 8; i < 15; i++) this.setFunction(8, this.size - 15 + i, bitAt(bits, i))
    this.setFunction(8, this.size - 8, true)
  }

  drawVersion(): void {
    if (this.version < 7) return
    const bits = (this.version << 12) | bchRemainder(this.version, 0x1f25, 12, 6)
    for (let i = 0; i < 18; i++) {
      const dark = bitAt(bits, i)
      const a = this.size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      this.setFunction(a, b, dark)
      this.setFunction(b, a, dark)
    }
  }

  drawCodewords(data: number[]): void {
    const bits: number[] = []
    for (const byte of data) {
      for (let i = 7; i >= 0; i--) bits.push((byte >>> i) & 1)
    }
    let index = 0
    for (let right = this.size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5
      for (let vert = 0; vert < this.size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j
          const upward = ((right + 1) & 2) === 0
          const y = upward ? this.size - 1 - vert : vert
          if (!this.isFunction[y][x] && index < bits.length) {
            this.modules[y][x] = bits[index] === 1
            index++
          }
        }
      }
    }
  }

  applyMask(mask: number): void {
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        if (!this.isFunction[y][x] && maskCondition(mask, x, y)) this.modules[y][x] = !this.modules[y][x]
      }
    }
  }

  penaltyScore(): number {
    const size = this.size
    let result = 0
    const addHistory = (runLength: number, history: number[]): void => {
      if (history[0] === 0) runLength += size
      history.pop()
      history.unshift(runLength)
    }
    const countPatterns = (history: number[]): number => {
      const n = history[1]
      const core = n > 0 && history[2] === n && history[3] === n * 3 && history[4] === n && history[5] === n
      return (core && history[0] >= n * 4 && history[6] >= n ? 1 : 0) + (core && history[6] >= n * 4 && history[0] >= n ? 1 : 0)
    }
    const terminateAndCount = (color: boolean, runLength: number, history: number[]): number => {
      if (color) {
        addHistory(runLength, history)
        runLength = 0
      }
      runLength += size
      addHistory(runLength, history)
      return countPatterns(history)
    }
    const scanLine = (getter: (i: number) => boolean): void => {
      let runColor = false
      let runLength = 0
      const history = [0, 0, 0, 0, 0, 0, 0]
      for (let i = 0; i < size; i++) {
        if (getter(i) === runColor) {
          runLength++
          if (runLength === 5) result += 3
          else if (runLength > 5) result++
        } else {
          addHistory(runLength, history)
          if (!runColor) result += countPatterns(history) * 40
          runColor = getter(i)
          runLength = 1
        }
      }
      result += terminateAndCount(runColor, runLength, history) * 40
    }
    for (let y = 0; y < size; y++) scanLine(x => this.modules[y][x])
    for (let x = 0; x < size; x++) scanLine(y => this.modules[y][x])
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const color = this.modules[y][x]
        if (color === this.modules[y][x + 1] && color === this.modules[y + 1][x] && color === this.modules[y + 1][x + 1]) result += 3
      }
    }
    let dark = 0
    for (const row of this.modules) for (const cell of row) if (cell) dark++
    const total = size * size
    const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1
    result += Math.max(0, k) * 10
    return result
  }
}

export function encodeQr(text: string): QrMatrix {
  const bytes = Array.from(new TextEncoder().encode(text))
  let version = 0
  for (let v = 1; v <= 40; v++) {
    const charCountBits = v <= 9 ? 8 : 16
    const needBits = 4 + charCountBits + bytes.length * 8
    if (needBits <= getNumDataCodewords(v) * 8) {
      version = v
      break
    }
  }
  if (!version) throw new Error('QR data too long')
  const data = createBytes(version, bytes)
  const codewords = addEccAndInterleave(version, data)
  const builder = new QrBuilder(version)
  builder.drawFunctionPatterns()
  builder.drawCodewords(codewords)
  let bestMask = 0
  let bestPenalty = Infinity
  for (let mask = 0; mask < 8; mask++) {
    builder.applyMask(mask)
    builder.drawFormatBits(mask)
    const penalty = builder.penaltyScore()
    if (penalty < bestPenalty) {
      bestPenalty = penalty
      bestMask = mask
    }
    builder.applyMask(mask)
  }
  builder.applyMask(bestMask)
  builder.drawFormatBits(bestMask)
  return { version, size: builder.size, modules: builder.modules }
}
