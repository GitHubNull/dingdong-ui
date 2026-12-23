import type { HighlightLine, HttpHeaderViewOptions } from './httpTypes'

/** 内置常见低价值请求/响应头（不含 Host、Content-*、Cookie、Authorization、Date 等关键头） */
export const DEFAULT_NOISE_HTTP_HEADERS: readonly string[] = [
  'connection',
  'keep-alive',
  'proxy-connection',
  'upgrade-insecure-requests',
  'sec-fetch-site',
  'sec-fetch-mode',
  'sec-fetch-dest',
  'sec-fetch-user',
  'sec-ch-ua',
  'sec-ch-ua-mobile',
  'sec-ch-ua-platform',
  'sec-ch-ua-arch',
  'sec-ch-ua-bitness',
  'sec-ch-ua-model',
  'sec-ch-ua-wow64',
  'sec-ch-ua-full-version',
  'sec-ch-ua-full-version-list',
  'dnt',
  'te',
  'priority'
]

/** 支持本地时间化的 HTTP 日期头（排除 retry-after、age 等秒数头） */
export const HTTP_DATE_HEADER_NAMES: readonly string[] = [
  'date',
  'last-modified',
  'if-modified-since',
  'if-unmodified-since',
  'expires'
]

export const DEFAULT_HTTP_DATE_FORMAT = 'YYYY-MM-DD HH:mm:ss.SSSS'

export function resolveNoiseHeaderSet(options?: HttpHeaderViewOptions): Set<string> {
  const base = options?.defaultNoiseHeaders ?? DEFAULT_NOISE_HTTP_HEADERS
  const merged = [...base, ...(options?.extraNoiseHeaders ?? [])]
    .map(name => name.trim().toLowerCase())
    .filter(Boolean)
  return new Set(merged)
}

function headerNameOf(line: string): string {
  const idx = line.indexOf(':')
  return idx > 0 ? line.slice(0, idx).trim().toLowerCase() : ''
}

export function isNoiseHeaderLine(line: string, noiseSet: Set<string>): boolean {
  const name = headerNameOf(line)
  return name !== '' && noiseSet.has(name)
}

/** 过滤低价值头（保留首行起始行、空分隔行与非目标头；折叠续行跟随所属头一起隐藏） */
export function filterNoiseHeaderLines(
  headLines: HighlightLine[],
  noiseSet: Set<string>
): { lines: HighlightLine[]; hiddenCount: number; totalNoiseCount: number } {
  const totalNoiseCount = countNoiseHeaders(headLines, noiseSet)
  const lines: HighlightLine[] = []
  let hiddenCount = 0
  let hidingContinuation = false
  for (let i = 0; i < headLines.length; i++) {
    const line = headLines[i]
    if (i === 0 || line.text.trim() === '') {
      hidingContinuation = false
      lines.push(line)
      continue
    }
    if (isNoiseHeaderLine(line.text, noiseSet)) {
      hidingContinuation = true
      hiddenCount++
      continue
    }
    if (hidingContinuation && /^\s/.test(line.text)) continue
    hidingContinuation = false
    lines.push(line)
  }
  return { lines, hiddenCount, totalNoiseCount }
}

function countNoiseHeaders(headLines: HighlightLine[], noiseSet: Set<string>): number {
  let count = 0
  for (let i = 1; i < headLines.length; i++) {
    if (isNoiseHeaderLine(headLines[i].text, noiseSet)) count++
  }
  return count
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/**
 * 将日期字符串格式化为本地时区显示文本；非法日期返回 null。
 * S/SS/SSS 截取毫秒，SSSS 及以上在毫秒后补零（不伪造更高精度）。
 */
export function formatLocalHttpDate(input: string, pattern: string = DEFAULT_HTTP_DATE_FORMAT): string | null {
  const value = input.trim()
  if (!value || /^-?\d+(\.\d+)?$/.test(value)) return null
  const ms = Date.parse(value)
  if (Number.isNaN(ms)) return null
  const d = new Date(ms)
  const frac = String(d.getMilliseconds()).padStart(3, '0')
  const tokens: Record<string, string> = {
    YYYY: String(d.getFullYear()).padStart(4, '0'),
    MM: pad2(d.getMonth() + 1),
    M: String(d.getMonth() + 1),
    DD: pad2(d.getDate()),
    D: String(d.getDate()),
    HH: pad2(d.getHours()),
    H: String(d.getHours()),
    mm: pad2(d.getMinutes()),
    m: String(d.getMinutes()),
    ss: pad2(d.getSeconds()),
    s: String(d.getSeconds())
  }
  return pattern.replace(/YYYY|MM|M|DD|D|HH|H|mm|m|ss|s|S+/g, token => {
    if (token.startsWith('S')) return frac.padEnd(token.length, '0').slice(0, token.length)
    return tokens[token] ?? token
  })
}

/** 转换单行 Header 的显示文本（非时间头或非法日期原样返回） */
export function localizeHeaderLineText(line: string, pattern: string = DEFAULT_HTTP_DATE_FORMAT): string {
  const name = headerNameOf(line)
  if (!HTTP_DATE_HEADER_NAMES.includes(name)) return line
  const idx = line.indexOf(':')
  const formatted = formatLocalHttpDate(line.slice(idx + 1), pattern)
  if (!formatted) return line
  return `${line.slice(0, idx + 1)} ${formatted}`
}

export interface PrettySectionInput {
  allLines: HighlightLine[]
  headerCount: number
  nodeVisibleLines: HighlightLine[]
  headerExpanded: boolean
  bodyExpanded: boolean
  hideNoise: boolean
  noiseSet: Set<string>
  localizeDates: boolean
  dateFormat: string
}

export interface PrettySectionResult {
  lines: HighlightLine[]
  hiddenCount: number
  totalNoiseCount: number
}

/** pretty 视图显示层流水线：节点折叠结果之上叠加 Header/Body 整体折叠、低价值头过滤与时间本地化 */
export function buildPrettyDisplayLines(input: PrettySectionInput): PrettySectionResult {
  const headerSet = new Set(input.allLines.slice(0, input.headerCount).map(l => l.lineNumber))
  const visibleHead = input.nodeVisibleLines.filter(l => headerSet.has(l.lineNumber))
  const visibleBody = input.nodeVisibleLines.filter(l => !headerSet.has(l.lineNumber))

  const filtered = filterNoiseHeaderLines(input.allLines.slice(0, input.headerCount), input.noiseSet)
  let headOut: HighlightLine[]
  if (!input.headerExpanded) {
    headOut = visibleHead.slice(0, 1)
  } else {
    const base = input.hideNoise ? filterNoiseHeaderLines(visibleHead, input.noiseSet).lines : visibleHead
    headOut = input.localizeDates
      ? base.map((line, idx) => {
        if (idx === 0 || line.text.trim() === '') return line
        const text = localizeHeaderLineText(line.text, input.dateFormat)
        return text === line.text ? line : { ...line, text }
      })
      : base
  }

  return {
    lines: [...headOut, ...(input.bodyExpanded ? visibleBody : [])],
    hiddenCount: filtered.hiddenCount,
    totalNoiseCount: filtered.totalNoiseCount
  }
}
