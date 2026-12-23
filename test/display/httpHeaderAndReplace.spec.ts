// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_HTTP_DATE_FORMAT,
  DEFAULT_NOISE_HTTP_HEADERS,
  buildPrettyDisplayLines,
  filterNoiseHeaderLines,
  formatLocalHttpDate,
  localizeHeaderLineText,
  resolveNoiseHeaderSet
} from '@/components/ui/display/httpUtils/httpHeaderView'
import { computeHttpReplace, findTextMatches } from '@/components/ui/display/httpUtils/httpReplace'
import { splitTokensToLines } from '@/components/ui/display/httpUtils/httpHighlight'
import type { HighlightLine, SearchOptions } from '@/components/ui/display/httpUtils/httpTypes'

const KW: SearchOptions = { regex: false, caseSensitive: false, wholeWord: false }

function p2(n: number): string { return String(n).padStart(2, '0') }

describe('httpHeaderView 低价值头与时间本地化', () => {
  it('内置默认列表不含关键头，extraNoiseHeaders 追加且大小写不敏感去重，defaultNoiseHeaders 可覆盖', () => {
    const def = resolveNoiseHeaderSet()
    expect(def.has('connection')).toBe(true)
    expect(def.has('sec-fetch-site')).toBe(true)
    for (const critical of ['host', 'content-type', 'content-length', 'cookie', 'authorization', 'date']) {
      expect(def.has(critical)).toBe(false)
    }

    const appended = resolveNoiseHeaderSet({ extraNoiseHeaders: ['Connection', 'X-My-Noise', 'x-my-noise'] })
    expect(appended.size).toBe(DEFAULT_NOISE_HTTP_HEADERS.length + 1)
    expect(appended.has('x-my-noise')).toBe(true)

    const overridden = resolveNoiseHeaderSet({ defaultNoiseHeaders: ['X-Only'], extraNoiseHeaders: ['X-Extra'] })
    expect(Array.from(overridden).sort()).toEqual(['x-extra', 'x-only'])
  })

  it('filterNoiseHeaderLines 保留起始行、空行和关键头，折叠续行随所属头一起隐藏', () => {
    const raw = ['GET / HTTP/1.1', 'Connection: keep-alive', ' folded-part', 'Host: a.com', 'Sec-Fetch-Mode: cors', 'X-Keep: 1', '']
    const lines = splitTokensToLines(raw.join('\n'), [])
    const r = filterNoiseHeaderLines(lines, resolveNoiseHeaderSet())
    expect(r.totalNoiseCount).toBe(2)
    expect(r.hiddenCount).toBe(2)
    expect(r.lines.map(l => l.text)).toEqual(['GET / HTTP/1.1', 'Host: a.com', 'X-Keep: 1', ''])
  })

  it('formatLocalHttpDate 使用本地时区并支持 SSSS 补零（不伪造毫秒外精度）与非法值保护', () => {
    const iso = '2026-12-23T14:00:00.123Z'
    const d = new Date(Date.parse(iso))
    const expectedLocal = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`
    expect(formatLocalHttpDate(iso, DEFAULT_HTTP_DATE_FORMAT)).toBe(`${expectedLocal}.1230`)
    expect(formatLocalHttpDate(iso, 'YYYY/MM/DD HH:mm:ss')).toBe(`${d.getFullYear()}/${p2(d.getMonth() + 1)}/${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`)
    expect(formatLocalHttpDate(iso, 'ss.S|ss.SS|ss.SSS|ss.SSSSS')).toBe(`${p2(d.getSeconds())}.1|${p2(d.getSeconds())}.12|${p2(d.getSeconds())}.123|${p2(d.getSeconds())}.12300`)
    expect(formatLocalHttpDate('120', DEFAULT_HTTP_DATE_FORMAT)).toBeNull()
    expect(formatLocalHttpDate('not a date', DEFAULT_HTTP_DATE_FORMAT)).toBeNull()
  })

  it('localizeHeaderLineText 只转换时间头且只改行文本', () => {
    const iso = new Date('2026-12-23T08:09:10.005Z').toUTCString()
    const out = localizeHeaderLineText(`Date: ${iso}`, 'YYYY-MM-DD HH:mm:ss')
    expect(out).toMatch(/^Date: \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
    expect(out).not.toContain('GMT')
    expect(localizeHeaderLineText('Host: example.com', 'YYYY')).toBe('Host: example.com')
    expect(localizeHeaderLineText('Expires: invalid-date', 'YYYY')).toBe('Expires: invalid-date')
  })

  it('buildPrettyDisplayLines 默认原样返回，折叠 header 只留首行、折叠 body 去 body 行', () => {
    const all: HighlightLine[] = splitTokensToLines('GET / HTTP/1.1\nA: 1\n\nline b1\nline b2', [])
    const base = { allLines: all, headerCount: 3, nodeVisibleLines: all, hideNoise: false, noiseSet: new Set<string>(), localizeDates: false, dateFormat: 'YYYY' }
    expect(buildPrettyDisplayLines({ ...base, headerExpanded: true, bodyExpanded: true }).lines).toHaveLength(5)
    const hCollapsed = buildPrettyDisplayLines({ ...base, headerExpanded: false, bodyExpanded: true })
    expect(hCollapsed.lines.map(l => l.text)).toEqual(['GET / HTTP/1.1', 'line b1', 'line b2'])
    const bCollapsed = buildPrettyDisplayLines({ ...base, headerExpanded: true, bodyExpanded: false })
    expect(bCollapsed.lines.map(l => l.text)).toEqual(['GET / HTTP/1.1', 'A: 1', ''])
  })
})

describe('httpReplace 报文替换纯函数', () => {
  it('关键词替换字面量处理（不展开 $1），正则替换展开 $1 捕获组', () => {
    const kw = computeHttpReplace({ text: 'foo', query: 'foo', replacement: '$1x', options: KW, scope: 'all', action: 'all', selection: null })
    expect(kw.text).toBe('$1x')
    const rx = computeHttpReplace({ text: 'ab-12 cd-34', query: '(ab|cd)-(\\d+)', replacement: '$2/$1', options: { ...KW, regex: true }, scope: 'all', action: 'all', selection: null })
    expect(rx).toMatchObject({ count: 2, text: '12/ab 34/cd' })
  })

  it('大小写敏感与全词开关在替换匹配中生效', () => {
    const cs = computeHttpReplace({ text: 'Foo foo fooBar', query: 'foo', replacement: 'X', options: { ...KW, caseSensitive: true }, scope: 'all', action: 'all', selection: null })
    expect(cs.text).toBe('Foo X XBar')
    const ww = computeHttpReplace({ text: 'Foo foo fooBar', query: 'foo', replacement: 'X', options: { ...KW, wholeWord: true }, scope: 'all', action: 'all', selection: null })
    expect(ww).toMatchObject({ count: 2, text: 'X X fooBar' })
  })

  it('选区替换只改选区范围且选区外字节保留，selection 边界随长度同步更新', () => {
    const text = 'foo foo foo foo'
    const sel = { start: 4, end: 15 } // 'foo foo fo' 包含第 2、3 个完整 foo（4..7、8..11）与第 4 个开头？精确选 4..11
    const r = computeHttpReplace({ text, query: 'foo', replacement: 'longer', options: KW, scope: 'selection', action: 'all', selection: { start: 4, end: 11 } })
    expect(r.text).toBe('foo longer longer foo')
    expect(r.selection).toEqual({ start: 4, end: 4 + 'longer longer'.length })
    void sel
  })

  it('连续替换下一个逐个向后推进、替换上一个逐个向前推进（游标锚定不受替换文本长度变化影响）', () => {
    let text = 'a a a a'
    let cursor: number | null = null
    const step = (action: 'next' | 'prev') => {
      const r = computeHttpReplace({ text, query: 'a', replacement: 'XY', options: KW, scope: 'all', action, selection: null, cursor })
      text = r.text
      cursor = r.cursor
    }
    step('next')
    expect(text).toBe('XY a a a')
    step('next')
    expect(text).toBe('XY XY a a')
    step('next')
    expect(text).toBe('XY XY XY a')
  })

  it('替换上一个独立连续调用从末尾逐个向前替换', () => {
    let text = 'a b a b a'
    let cursor: number | null = null
    for (let i = 0; i < 3; i++) {
      const r = computeHttpReplace({ text, query: 'a', replacement: 'Q', options: KW, scope: 'all', action: 'prev', selection: null, cursor })
      text = r.text
      cursor = r.cursor
    }
    expect(text).toBe('Q b Q b Q')
  })

  it('零宽正则匹配被跳过不死循环；选区为空时选区替换不改全文', () => {
    expect(findTextMatches('abc', 'x*', { ...KW, regex: true })).toEqual([])
    const r = computeHttpReplace({ text: 'a a', query: 'a', replacement: 'b', options: KW, scope: 'selection', action: 'all', selection: { start: 0, end: 0 } })
    expect(r).toMatchObject({ count: 0, text: 'a a' })
  })
})
