// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { decodeBase64, decodeUrl, encodeBase64, encodeUrl } from '@/components/ui/form/codeEditor/encode'
import { findMatches, mapMatchesToLines, replaceMatches, replacementForMatch } from '@/components/ui/form/codeEditor/search'
import { formatShortcut, matchesShortcut, parseShortcut, resolveShortcuts } from '@/components/ui/form/codeEditor/shortcuts'
import { useEditorHistory } from '@/components/ui/form/codeEditor/useEditorHistory'
import { deleteLines, moveLines } from '@/components/ui/form/codeEditor/lineOps'
import { computeMinimapGeometry, minimapScrollTopFromRatio, minimapScrollTopFromViewportTop } from '@/components/ui/form/codeEditor/minimapUtils'
import { adjustHighlightRanges, mapHighlightsToLines } from '@/components/ui/form/codeEditor/highlightRanges'

function keydown(init: Partial<KeyboardEvent>): KeyboardEvent {
  return {
    key: '',
    code: '',
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...init
  } as KeyboardEvent
}

describe('code editor encodings', () => {
  it('round-trips unicode base64 and URL payloads', () => {
    const text = '中文 🚀 hello'
    expect(decodeBase64(encodeBase64(text))).toBe(text)
    expect(encodeBase64('foo')).toBe('Zm9v')
    expect(decodeBase64('Zm9v')).toBe('foo')
    const url = 'a b/c?d=中'
    expect(decodeUrl(encodeUrl(url))).toBe(url)
    expect(encodeUrl('a b')).toBe('a%20b')
    expect(() => decodeBase64('!!!')).toThrow()
    expect(() => decodeUrl('%E0%A4%A')).toThrow()
  })
})

describe('code editor search utilities', () => {
  const base = { caseSensitive: false, wholeWord: false, regex: false }

  it('matches plain, case-sensitive, whole-word and regex queries', () => {
    const text = 'Foo foo food'
    expect(findMatches(text, { ...base, query: 'foo' }).matches).toEqual([
      { start: 0, end: 3 }, { start: 4, end: 7 }, { start: 8, end: 11 }
    ])
    expect(findMatches(text, { ...base, query: 'foo', caseSensitive: true }).matches).toEqual([
      { start: 4, end: 7 }, { start: 8, end: 11 }
    ])
    expect(findMatches(text, { ...base, query: 'foo', wholeWord: true }).matches).toEqual([
      { start: 0, end: 3 }, { start: 4, end: 7 }
    ])
    expect(findMatches(text, { ...base, query: 'f\\w+', regex: true }).matches.length).toBe(3)
    expect(findMatches(text, { ...base, query: '' }).matches).toEqual([])
    expect(findMatches(text, { ...base, query: '[', regex: true }).error).toBe('invalid-regex')
    expect(findMatches('aaa', { ...base, query: 'a*', regex: true }).matches).toEqual([
      { start: 0, end: 3 }
    ])
  })

  it('restricts matches to scope bounds', () => {
    const text = 'foo foo foo'
    const result = findMatches(text, { ...base, query: 'foo', scopeStart: 4, scopeEnd: 11 })
    expect(result.matches).toEqual([{ start: 4, end: 7 }, { start: 8, end: 11 }])
    expect(findMatches(text, { ...base, query: 'foo', scopeStart: 4, scopeEnd: 4 }).matches).toEqual([])
  })

  it('expands regex replacements with captures, named groups and literals', () => {
    const text = 'a@b c@d'
    const options = { ...base, query: '(\\w+)@(\\w+)', regex: true }
    const matches = findMatches(text, options).matches
    expect(replacementForMatch(text, matches[0], '$2:$1', options)).toBe('b:a')
    expect(replacementForMatch(text, matches[0], '$&!', options)).toBe('a@b!')
    expect(replacementForMatch(text, matches[0], '$$', options)).toBe('$')
    const named = { ...base, query: '(?<user>\\w+)@\\w+', regex: true }
    const namedMatch = findMatches(text, named).matches[0]
    expect(replacementForMatch(text, namedMatch, '$<user>', named)).toBe('a')
    expect(replaceMatches(text, matches, '$2:$1', options)).toBe('b:a d:c')
    expect(replacementForMatch('foo', { start: 0, end: 3 }, '$1', { ...base, query: 'foo' })).toBe('$1')
    expect(replaceMatches('foo', [{ start: 0, end: 3 }], 'X', { ...base, query: 'foo' })).toBe('X')
  })

  it('maps matches to line segments and marks the active match', () => {
    const text = 'foo bar\nfoo'
    const matches = [{ start: 0, end: 3 }, { start: 8, end: 11 }]
    expect(mapMatchesToLines(text, matches, 1)).toEqual([
      [{ start: 0, end: 3, active: false }],
      [{ start: 0, end: 3, active: true }]
    ])
    const crossing = mapMatchesToLines('ab\ncd', [{ start: 1, end: 4 }], 0)
    expect(crossing).toEqual([
      [{ start: 1, end: 2, active: true }],
      [{ start: 0, end: 1, active: true }]
    ])
  })
})

describe('code editor shortcuts', () => {
  it('parses, matches and formats shortcut specs', () => {
    expect(parseShortcut('Mod+Shift+Z')).toMatchObject({ mod: true, shift: true, key: 'z' })
    expect(parseShortcut('Ctrl++')).toMatchObject({ ctrl: true, plus: true })
    expect(parseShortcut('')).toBeNull()
    expect(matchesShortcut(keydown({ key: 'z', ctrlKey: true }), 'Mod+Z')).toBe(true)
    expect(matchesShortcut(keydown({ key: 'z', metaKey: true }), 'Mod+Z')).toBe(true)
    expect(matchesShortcut(keydown({ key: 'z', ctrlKey: true }), 'Mod+Shift+Z')).toBe(false)
    expect(matchesShortcut(keydown({ key: 'Z', ctrlKey: true, shiftKey: true }), 'Mod+Shift+Z')).toBe(true)
    expect(matchesShortcut(keydown({ key: 'Backspace', altKey: true }), 'Alt+Backspace')).toBe(true)
    expect(matchesShortcut(keydown({ key: '+', ctrlKey: true, shiftKey: true }), 'Ctrl+Shift+=')).toBe(true)
    expect(matchesShortcut(keydown({ key: '_', ctrlKey: true, shiftKey: true }), 'Ctrl+Shift+-')).toBe(true)
    expect(matchesShortcut(keydown({ key: 'F3' }), 'F3')).toBe(true)
    expect(formatShortcut('Mod+Shift+Z')).toBe('Ctrl+Shift+Z')
    expect(formatShortcut('Ctrl+ArrowDown')).toBe('Ctrl+↓')
    expect(resolveShortcuts({ undo: 'Alt+Backspace' })).toMatchObject({ undo: 'Alt+Backspace', redo: 'Mod+Shift+Z', search: 'Mod+F', replace: 'Mod+H', moveLineUp: 'Mod+ArrowUp', moveLineDown: 'Mod+ArrowDown', deleteLine: 'Mod+D', zoomIn: 'Mod+Shift+=', zoomOut: 'Mod+Shift+-' })
    expect(matchesShortcut(keydown({ key: 'ArrowUp', ctrlKey: true }), 'Mod+ArrowUp')).toBe(true)
    expect(matchesShortcut(keydown({ key: 'd', metaKey: true }), 'Mod+D')).toBe(true)
    expect(formatShortcut('Mod+ArrowUp')).toBe('Ctrl+↑')
  })
})

describe('code editor history', () => {
  it('coalesces typing, records edits and supports undo/redo with limit', () => {
    vi.useFakeTimers()
    const history = useEditorHistory(3)
    history.reset({ value: '', start: 0, end: 0 })
    expect(history.canUndo.value).toBe(false)
    history.record({ value: 'a', start: 1, end: 1 }, 'input')
    history.record({ value: 'ab', start: 2, end: 2 }, 'input')
    expect(history.canUndo.value).toBe(true)
    expect(history.undo()).toEqual({ value: '', start: 0, end: 0 })
    expect(history.canRedo.value).toBe(true)
    expect(history.redo()).toEqual({ value: 'ab', start: 2, end: 2 })
    vi.advanceTimersByTime(1000)
    history.record({ value: 'abc', start: 3, end: 3 }, 'input')
    expect(history.undo()).toEqual({ value: 'ab', start: 2, end: 2 })
    expect(history.redo()).toEqual({ value: 'abc', start: 3, end: 3 })
    history.record({ value: '1', start: 1, end: 1 }, 'edit')
    history.record({ value: '2', start: 1, end: 1 }, 'edit')
    history.record({ value: '3', start: 1, end: 1 }, 'edit')
    expect(history.undo()).toEqual({ value: '2', start: 1, end: 1 })
    expect(history.undo()).toEqual({ value: '1', start: 1, end: 1 })
    expect(history.redo()).toEqual({ value: '2', start: 1, end: 1 })
    vi.useRealTimers()
  })
})

describe('code editor line operations', () => {
  it('moves the current line up and down preserving caret column', () => {
    expect(moveLines('A\nB\nC', 2, 2, -1)).toEqual({ value: 'B\nA\nC', selectionStart: 0, selectionEnd: 0 })
    expect(moveLines('A\nB\nC', 2, 2, 1)).toEqual({ value: 'A\nC\nB', selectionStart: 4, selectionEnd: 4 })
    expect(moveLines('A\nBB\nC', 3, 3, -1)).toEqual({ value: 'BB\nA\nC', selectionStart: 1, selectionEnd: 1 })
    expect(moveLines('A\nB', 0, 0, -1)).toBeNull()
    expect(moveLines('A\nB', 2, 2, 1)).toBeNull()
  })

  it('moves selected lines up and down including trailing newline boundaries', () => {
    const value = 'A\nB\nC\nD'
    expect(moveLines(value, 2, 6, -1)).toEqual({ value: 'B\nC\nA\nD', selectionStart: 0, selectionEnd: 4 })
    expect(moveLines(value, 2, 6, 1)).toEqual({ value: 'A\nD\nB\nC', selectionStart: 4, selectionEnd: 7 })
    expect(moveLines(value, 2, 5, -1)).toEqual({ value: 'B\nC\nA\nD', selectionStart: 0, selectionEnd: 3 })
    expect(moveLines(value, 2, 3, 1)).toEqual({ value: 'A\nC\nB\nD', selectionStart: 4, selectionEnd: 5 })
  })

  it('deletes current line or selected lines and places the caret', () => {
    expect(deleteLines('A\nB\nC', 2, 2)).toEqual({ value: 'A\nC', selectionStart: 2, selectionEnd: 2 })
    expect(deleteLines('A\nB\nC', 0, 0)).toEqual({ value: 'B\nC', selectionStart: 0, selectionEnd: 0 })
    expect(deleteLines('A\nB\nC', 4, 4)).toEqual({ value: 'A\nB', selectionStart: 2, selectionEnd: 2 })
    expect(deleteLines('A\nB\nC\nD', 2, 5)).toEqual({ value: 'A\nD', selectionStart: 2, selectionEnd: 2 })
    expect(deleteLines('A', 0, 0)).toEqual({ value: '', selectionStart: 0, selectionEnd: 0 })
    expect(deleteLines('', 0, 0)).toBeNull()
  })
})

describe('code editor minimap geometry', () => {
  it('fits short content and centers viewport ratios when scrollable', () => {
    const short = computeMinimapGeometry(10, 0, 300, 300, 300)
    expect(short.contentHeight).toBe(88)
    expect(short.viewportTop).toBe(0)
    expect(short.viewportHeight).toBe(88)
    expect(short.viewBoxHeight).toBe(38)
    expect(short.scrollable).toBe(false)

    const tall = computeMinimapGeometry(100, 400, 1000, 200, 200)
    expect(tall.contentHeight).toBeCloseTo(200, 5)
    expect(tall.viewBoxHeight).toBe(308)
    expect(tall.viewportHeight).toBeCloseTo(40, 1)
    expect(tall.viewportTop).toBeCloseTo(80, 1)
    expect(tall.scrollable).toBe(true)

    const clamped = computeMinimapGeometry(100, 900, 1000, 200, 200)
    expect(clamped.viewportTop + clamped.viewportHeight).toBeLessThanOrEqual(clamped.contentHeight + 0.001)
    const minViewport = computeMinimapGeometry(5000, 0, 500000, 100, 200)
    expect(minViewport.viewportHeight).toBeGreaterThanOrEqual(10)
  })

  it('maps pointer ratios back to scroll positions', () => {
    expect(minimapScrollTopFromRatio(0.5, 1000, 200)).toBe(400)
    expect(minimapScrollTopFromRatio(0, 1000, 200)).toBe(0)
    expect(minimapScrollTopFromRatio(1, 1000, 200)).toBe(800)
    expect(minimapScrollTopFromRatio(0.5, 200, 200)).toBe(0)
    expect(minimapScrollTopFromRatio(2, 1000, 200)).toBe(800)
    expect(minimapScrollTopFromViewportTop(50, 200, 1000, 200)).toBe(250)
    expect(minimapScrollTopFromViewportTop(40, 200, 1000, 200)).toBe(200)
    expect(minimapScrollTopFromViewportTop(200, 200, 1000, 200)).toBe(800)
    expect(minimapScrollTopFromViewportTop(0, 200, 1000, 200)).toBe(0)
    expect(minimapScrollTopFromViewportTop(50, 104, 280, 280)).toBe(0)
  })
})

describe('code editor highlight ranges', () => {
  it('maps highlight ranges to line segments with clamping and overlap normalization', () => {
    const text = 'foo bar\nbaz qux'
    expect(mapHighlightsToLines(text, [{ start: 0, end: 3, color: '#f00' }, { start: 8, end: 11 }])).toEqual([
      [{ start: 0, end: 3, color: '#f00' }],
      [{ start: 0, end: 3, color: 'var(--gce-hl-yellow)' }]
    ])
    expect(mapHighlightsToLines('bar\nbaz', [{ start: 1, end: 5, color: 'c' }])).toEqual([
      [{ start: 1, end: 3, color: 'c' }],
      [{ start: 0, end: 1, color: 'c' }]
    ])
    expect(mapHighlightsToLines('abcdef', [
      { start: -5, end: 5, color: 'a' },
      { start: 3, end: 8, color: 'b' },
      { start: 12, end: 20, color: 'c' }
    ])).toEqual([[{ start: 0, end: 5, color: 'a' }, { start: 5, end: 6, color: 'b' }]])
  })

  it('adjusts highlight offsets across insertions, deletions and replacements', () => {
    expect(adjustHighlightRanges([{ start: 0, end: 5, color: 'c' }], 'hello', 'Xhello'))
      .toEqual([{ start: 1, end: 6, color: 'c' }])
    expect(adjustHighlightRanges([{ start: 0, end: 5, color: 'c' }], 'hello', 'helloX'))
      .toEqual([{ start: 0, end: 5, color: 'c' }])
    expect(adjustHighlightRanges([{ start: 0, end: 5, color: 'c' }], 'hello', 'heXllo'))
      .toEqual([{ start: 0, end: 6, color: 'c' }])
    expect(adjustHighlightRanges([{ start: 0, end: 5, color: 'c' }], 'hello', 'hel'))
      .toEqual([{ start: 0, end: 3, color: 'c' }])
    expect(adjustHighlightRanges([{ start: 0, end: 5, color: 'c' }], 'hello', 'lo'))
      .toEqual([{ start: 0, end: 2, color: 'c' }])
    expect(adjustHighlightRanges([{ start: 0, end: 5, color: 'c' }], 'hello', '')).toEqual([])
    expect(adjustHighlightRanges([{ start: 3, end: 6, color: 'c' }], 'abcdef', 'abef'))
      .toEqual([{ start: 2, end: 4, color: 'c' }])
    expect(adjustHighlightRanges([{ start: 0, end: 3, color: 'c' }], 'abcdef', 'abef'))
      .toEqual([{ start: 0, end: 2, color: 'c' }])
    expect(adjustHighlightRanges([{ start: 2, end: 3, color: 'c' }], 'abcdef', 'aXef')).toEqual([])
    expect(adjustHighlightRanges([{ start: 1, end: 3, color: 'c' }], 'abcdef', 'aXYef')).toEqual([])
    expect(adjustHighlightRanges([], 'a', 'b')).toEqual([])
    expect(adjustHighlightRanges([{ start: 0, end: 2 }], 'ab', 'ab')).toEqual([{ start: 0, end: 2 }])
  })
})
