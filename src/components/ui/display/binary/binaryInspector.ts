import type { BinaryEndianness, InspectorEntry } from './binaryTypes'

const MAX_STRING_BYTES = 24

function formatUnixTimestamp(seconds: number): string {
  // 限制在合理年份区间（1970 ~ 2100），避免明显非时间戳的随机大数产生误导
  if (seconds < 0 || seconds > 4102444800) return '—'
  const date = new Date(seconds * 1000)
  if (Number.isNaN(date.getTime())) return '—'
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} `
    + `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())} UTC`
}

function formatFloat(value: number, precision: number): string {
  if (Number.isNaN(value)) return 'NaN'
  if (!Number.isFinite(value)) return value > 0 ? '+Infinity' : '-Infinity'
  if (value === 0) return Object.is(value, -0) ? '-0' : '0'
  const abs = Math.abs(value)
  if (abs >= 1e9 || abs < 1e-4) return value.toExponential(precision - 1)
  return Number(value.toPrecision(precision)).toString()
}

function decodeUtf8Preview(slice: Uint8Array): string {
  if (!slice.length) return '—'
  let end = slice.length
  for (let i = 0; i < slice.length; i++) {
    if (slice[i] === 0) {
      end = i
      break
    }
  }
  const sub = slice.subarray(0, end)
  if (!sub.length) return '""'
  try {
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(sub)
    const clean = decoded.replace(/[\x00-\x1f\x7f]/g, '.')
    return `"${clean}"`
  } catch {
    return '—'
  }
}

function decodeUtf16Preview(slice: Uint8Array, littleEndian: boolean): string {
  const usable = Math.floor(slice.length / 2) * 2
  if (usable < 2) return '—'
  const view = new DataView(slice.buffer, slice.byteOffset, usable)
  let out = ''
  for (let i = 0; i < usable; i += 2) {
    const code = view.getUint16(i, littleEndian)
    if (code === 0) break
    out += code >= 32 && code !== 127 ? String.fromCharCode(code) : '.'
  }
  return `"${out}"`
}

function entry(
  key: string,
  labelKey: string,
  byteLength: number,
  available: boolean,
  value: string
): InspectorEntry {
  return { key, labelKey, byteLength, available, value: available ? value : '—' }
}

/**
 * 010 Editor 风格 Data Inspector：从指定偏移实时解读各类整型、浮点、时间戳与字符串。
 * slice 应为从光标偏移起始读取的连续字节切片（建议至少读取 24 字节）。
 */
export function inspectBytes(slice: Uint8Array, endianness: BinaryEndianness): InspectorEntry[] {
  const len = slice.length
  const le = endianness === 'le'
  const view = new DataView(slice.buffer, slice.byteOffset, len)

  const b0 = len >= 1 ? slice[0] : 0
  const binaryStr = b0.toString(2).padStart(8, '0')
  const asciiChar = b0 >= 32 && b0 <= 126 ? `'${String.fromCharCode(b0)}'` : `0x${b0.toString(16).padStart(2, '0').toUpperCase()}`

  const has1 = len >= 1
  const has2 = len >= 2
  const has4 = len >= 4
  const has8 = len >= 8

  const uint32Val = has4 ? view.getUint32(0, le) : 0
  const timeText = has4 ? formatUnixTimestamp(uint32Val) : '—'

  return [
    entry('binary', 'ui.binaryEditor.inspector.binary', 1, has1, binaryStr),
    entry('char', 'ui.binaryEditor.inspector.char', 1, has1, asciiChar),
    entry('int8', 'ui.binaryEditor.inspector.int8', 1, has1, has1 ? String(view.getInt8(0)) : ''),
    entry('uint8', 'ui.binaryEditor.inspector.uint8', 1, has1, has1 ? String(view.getUint8(0)) : ''),
    entry('int16', 'ui.binaryEditor.inspector.int16', 2, has2, has2 ? String(view.getInt16(0, le)) : ''),
    entry('uint16', 'ui.binaryEditor.inspector.uint16', 2, has2, has2 ? String(view.getUint16(0, le)) : ''),
    entry('int32', 'ui.binaryEditor.inspector.int32', 4, has4, has4 ? String(view.getInt32(0, le)) : ''),
    entry('uint32', 'ui.binaryEditor.inspector.uint32', 4, has4, has4 ? String(uint32Val) : ''),
    entry('int64', 'ui.binaryEditor.inspector.int64', 8, has8, has8 ? view.getBigInt64(0, le).toString() : ''),
    entry('uint64', 'ui.binaryEditor.inspector.uint64', 8, has8, has8 ? view.getBigUint64(0, le).toString() : ''),
    entry('float32', 'ui.binaryEditor.inspector.float32', 4, has4, has4 ? formatFloat(view.getFloat32(0, le), 7) : ''),
    entry('float64', 'ui.binaryEditor.inspector.float64', 8, has8, has8 ? formatFloat(view.getFloat64(0, le), 15) : ''),
    entry('unixTime', 'ui.binaryEditor.inspector.unixTime', 4, has4 && timeText !== '—', timeText),
    entry('utf8', 'ui.binaryEditor.inspector.utf8', Math.min(len, MAX_STRING_BYTES), has1, decodeUtf8Preview(slice.subarray(0, MAX_STRING_BYTES))),
    entry('utf16', 'ui.binaryEditor.inspector.utf16', Math.min(len, MAX_STRING_BYTES), has2, decodeUtf16Preview(slice.subarray(0, MAX_STRING_BYTES), le))
  ]
}
