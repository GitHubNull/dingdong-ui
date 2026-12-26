import { describe, expect, it } from 'vitest'
import { buildMirrorPieces, mirrorLines, normalizeMirrorText } from '../../src/components/ui/basic/textarea/mirrorPieces'

describe('normalizeMirrorText', () => {
  it('normalizes CRLF and lone CR to LF', () => {
    expect(normalizeMirrorText('a\r\nb\rc\nd')).toBe('a\nb\nc\nd')
  })
  it('leaves LF-only text unchanged', () => {
    expect(normalizeMirrorText('a\nb')).toBe('a\nb')
  })
})

describe('mirrorLines', () => {
  it('splits on LF after CRLF normalization', () => {
    expect(mirrorLines('a\r\nb')).toEqual(['a', 'b'])
  })
  it('treats an empty string as a single empty line', () => {
    expect(mirrorLines('')).toEqual([''])
  })
})

describe('buildMirrorPieces', () => {
  it('returns one plain piece when invisible rendering is off', () => {
    expect(buildMirrorPieces('a b\tc', false, 4)).toEqual([{ text: 'a b\tc', invisible: false }])
  })
  it('returns no pieces for an empty line', () => {
    expect(buildMirrorPieces('', true, 4)).toEqual([])
  })
  it('renders spaces as middle dots without merging into plain text', () => {
    expect(buildMirrorPieces('a b', true, 4)).toEqual([
      { text: 'a', invisible: false },
      { text: '·', invisible: true },
      { text: 'b', invisible: false }
    ])
  })
  it('merges consecutive spaces into a single invisible piece', () => {
    expect(buildMirrorPieces('a  b', true, 4)).toEqual([
      { text: 'a', invisible: false },
      { text: '··', invisible: true },
      { text: 'b', invisible: false }
    ])
  })
  it('pads tab markers to the next tab stop', () => {
    expect(buildMirrorPieces('a\tb', true, 4)).toEqual([
      { text: 'a', invisible: false },
      { text: '→  ', invisible: true },
      { text: 'b', invisible: false }
    ])
    expect(buildMirrorPieces('\tx', true, 2)).toEqual([
      { text: '→ ', invisible: true },
      { text: 'x', invisible: false }
    ])
  })
  it('renders NBSP as a degree sign', () => {
    expect(buildMirrorPieces('a\u00a0b', true, 4)).toEqual([
      { text: 'a', invisible: false },
      { text: '°', invisible: true },
      { text: 'b', invisible: false }
    ])
  })
  it('advances tab stops cumulatively and merges adjacent invisible pieces', () => {
    expect(buildMirrorPieces('\t\t', true, 4)).toEqual([
      { text: '→   →   ', invisible: true }
    ])
  })
})
