// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import {
  computeLineStarts,
  isPrintableSelection,
  lineHighlightSegments,
  resolveDomSelectionRange,
  HTTP_HIGHLIGHT_PRESETS,
  NORMAL_HIGHLIGHT_PRESETS,
  FLUORESCENT_HIGHLIGHT_PRESETS
} from '@/components/ui/display/httpUtils/httpTextHighlight'

describe('httpTextHighlight presets & offsets', () => {
  it('provides 6 normal and 6 fluorescent presets with css var colors', () => {
    expect(NORMAL_HIGHLIGHT_PRESETS).toHaveLength(6)
    expect(FLUORESCENT_HIGHLIGHT_PRESETS).toHaveLength(6)
    expect(HTTP_HIGHLIGHT_PRESETS).toHaveLength(12)
    for (const p of HTTP_HIGHLIGHT_PRESETS) {
      expect(p.value).toContain('var(--c-')
    }
  })

  it('computes line start offsets with newline separators', () => {
    expect(computeLineStarts(['abc', '', 'de'])).toEqual([0, 4, 5])
    expect(computeLineStarts([])).toEqual([])
  })
})

describe('lineHighlightSegments', () => {
  it('clips ranges to line bounds and converts to relative offsets', () => {
    const segs = lineHighlightSegments(
      [{ start: 2, end: 14, color: 'red' }],
      4,
      8
    )
    expect(segs).toEqual([{ start: 0, end: 8, color: 'red' }])
  })

  it('sorts and trims overlapping ranges deterministically', () => {
    const segs = lineHighlightSegments(
      [
        { start: 3, end: 6, color: 'b' },
        { start: 0, end: 5, color: 'a' }
      ],
      0,
      10
    )
    expect(segs).toEqual([
      { start: 0, end: 5, color: 'a' },
      { start: 5, end: 6, color: 'b' }
    ])
  })

  it('returns empty for zero length or out-of-line ranges', () => {
    expect(lineHighlightSegments([{ start: 1, end: 2 }], 0, 0)).toEqual([])
    expect(lineHighlightSegments([{ start: 20, end: 30 }], 0, 5)).toEqual([])
  })
})

describe('isPrintableSelection', () => {
  it('accepts printable text and rejects blank or binary control characters', () => {
    expect(isPrintableSelection('hello 世界\r\n')).toBe(true)
    expect(isPrintableSelection('   \n')).toBe(false)
    expect(isPrintableSelection('abc\x00def')).toBe(false)
    expect(isPrintableSelection('abc\x07def')).toBe(false)
    expect(isPrintableSelection('')).toBe(false)
  })
})

describe('resolveDomSelectionRange', () => {
  function buildRows() {
    const root = document.createElement('div')
    const rows = [
      { line: 1, text: 'GET /a HTTP/1.1' },
      { line: 2, text: 'Host: example.com' }
    ]
    for (const r of rows) {
      const row = document.createElement('div')
      row.className = 'g-http-view__row'
      row.dataset.line = String(r.line)
      const gutter = document.createElement('span')
      gutter.className = 'g-http-view__gutter'
      gutter.textContent = `${r.line}`
      const lineEl = document.createElement('span')
      lineEl.className = 'g-http-view__line'
      const toggle = document.createElement('button')
      toggle.className = 'g-http-view__fold-toggle'
      toggle.textContent = '▾'
      const bodySpan = document.createElement('span')
      bodySpan.textContent = r.text
      const eol = document.createElement('span')
      eol.className = 'g-http-view__eol'
      eol.textContent = '↵'
      lineEl.append(toggle, bodySpan, eol)
      row.append(gutter, lineEl)
      root.appendChild(row)
    }
    document.body.appendChild(root)
    return root
  }

  it('resolves cross-line range while skipping fold toggle, gutter and eol hints', () => {
    const root = buildRows()
    const line1Body = root.querySelectorAll('.g-http-view__row')[0]
      .querySelectorAll('span.g-http-view__line > span:not(.g-http-view__eol)')[0]!.firstChild!
    const line2Body = root.querySelectorAll('.g-http-view__row')[1]
      .querySelectorAll('span.g-http-view__line > span:not(.g-http-view__eol)')[0]!.firstChild!
    const range = document.createRange()
    range.setStart(line1Body, 4)
    range.setEnd(line2Body, 5)
    const lineStarts = [0, 17]
    const resolved = resolveDomSelectionRange(
      root,
      { rangeCount: 1, isCollapsed: false, getRangeAt: () => range } as unknown as Selection,
      n => lineStarts[n - 1]
    )
    // 从 line1 偏移 4 到 line1 末尾（长度 15 → 列 15），再到 line2 列 5
    expect(resolved).toEqual({ start: 4, end: 17 + 5 })
    root.remove()
  })

  it('returns null for selection outside root or collapsed selection', () => {
    const root = buildRows()
    const outside = document.createElement('div')
    outside.textContent = 'outside'
    document.body.appendChild(outside)
    const range = document.createRange()
    range.selectNodeContents(outside)
    const sel = { rangeCount: 1, isCollapsed: false, getRangeAt: () => range } as unknown as Selection
    expect(resolveDomSelectionRange(root, sel, () => 0)).toBeNull()
    expect(resolveDomSelectionRange(root, null, () => 0)).toBeNull()
    outside.remove()
    root.remove()
  })
})
