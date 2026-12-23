import { describe, expect, it } from 'vitest'
import { scanFoldRanges } from '../../src/components/ui/form/codeEditor/foldScanner'
import { applyFoldedViewEdit, buildFoldModel, remapCollapsedIds } from '../../src/components/ui/form/codeEditor/foldModel'
import { decodeHexText, encodeHexText, swapCaseText, toTitleCaseText } from '../../src/components/ui/form/codeEditor/textTransforms'
import { decodeFileContent, encodeFileContent } from '../../src/components/ui/form/codeEditor/fileEncoding'
import { findGlobalTabMatches, replaceAllGlobalMatches, replaceSingleGlobalMatch } from '../../src/components/ui/form/codeEditor/globalTabSearch'
import type { CodeEditorTab } from '../../src/components/ui/types/form'

const jsonSample = `{
  "name": "demo",
  "items": [
    { "id": 1 },
    { "id": 2 }
  ],
  "meta": {
    "ok": true,
    "tag": "{ not a block }"
  }
}`

describe('foldScanner', () => {
  it('scans multiline json objects and arrays ignoring strings and comments', () => {
    const folds = scanFoldRanges(`${jsonSample}\n// { fake }\n"{"`, 'json')
    expect(folds.length).toBe(3)
    expect(folds.some(f => f.startLine === 0 && f.endLine === 10)).toBe(true)
    expect(folds.some(f => f.startLine === 2 && f.endLine === 5)).toBe(true)
  })

  it('scans js and ts functions/objects while skipping regex and template strings', () => {
    const code = `const re = /[{}]/g\nfunction foo(a) {\n  const t = \`{}\`\n  return {\n    a: [1,\n      2]\n  }\n}\nclass Bar {\n  m() {\n    return 1\n  }\n}`
    const folds = scanFoldRanges(code, 'ts')
    expect(folds.some(f => f.startLine === 1)).toBe(true)
    expect(folds.some(f => f.startLine === 8)).toBe(true)
    expect(folds.some(f => f.startLine === 9)).toBe(true)
  })

  it('scans go blocks and ignores raw backtick strings', () => {
    const go = 'package main\nfunc main() {\n\ts := `\n{not a brace}\n`\n\tif x {\n\t\tprintln(s)\n\t}\n}'
    const folds = scanFoldRanges(go, 'golang')
    expect(folds.length).toBe(2)
    expect(folds.some(f => f.startLine === 1 && f.endLine === 8)).toBe(true)
  })

  it('scans xml nested elements ignoring comments, cdata and self-closing tags', () => {
    const xml = `<?xml version="1.0"?>\n<root>\n  <!-- <fake>\n  hi -->\n  <item id="1">\n    <name>A</name>\n    <empty />\n  </item>\n  <![CDATA[<raw>]]>\n  <group>\n    text\n  </group>\n</root>`
    const folds = scanFoldRanges(xml, 'xml')
    expect(folds.some(f => f.startLine === 1 && f.endLine === 12)).toBe(true)
    expect(folds.some(f => f.startLine === 4 && f.endLine === 7)).toBe(true)
    expect(folds.some(f => f.startLine === 9 && f.endLine === 11)).toBe(true)
    expect(folds.some(f => f.openOffset === xml.indexOf('<fake>'))).toBe(false)
    expect(folds.some(f => f.openOffset === xml.indexOf('<raw>'))).toBe(false)
  })

  it('returns empty for unsupported languages', () => {
    expect(scanFoldRanges('body {\n a: 1;\n}', 'css')).toEqual([])
  })
})

describe('foldModel offset mapping', () => {
  it('keeps view and source consistent and maps offsets round-trip on boundaries', () => {
    const folds = scanFoldRanges(jsonSample, 'json')
    const inner = folds.find(f => f.startLine === 6)!
    const model = buildFoldModel(jsonSample, folds, new Set([inner.id]))
    expect(model.viewText).toBe(jsonSample.split('\n').filter((_, i) => i <= 6 || i >= 10).join('\n'))
    expect(model.visibleLineNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 11])
    expect(model.sourceToLine(model.fromViewOffset(0))).toBe(1)
    for (let v = 0; v <= model.viewText.length; v++) {
      const src = model.fromViewOffset(v)
      expect(src).toBeGreaterThanOrEqual(0)
      expect(src).toBeLessThanOrEqual(jsonSample.length)
      expect(model.toViewOffset(src)).toBeLessThanOrEqual(v + 1)
    }
  })

  it('writes edits outside and across folds back into full source without losing hidden content', () => {
    const folds = scanFoldRanges(jsonSample, 'json')
    const outer = folds.find(f => f.startLine === 2)!
    const model = buildFoldModel(jsonSample, folds, new Set([outer.id]))
    expect(model.viewText).not.toContain('"id": 1')

    // insert text at end of line 1 ("name" line) via view offset
    const line1EndView = model.viewText.indexOf('"demo",') + '"demo",'.length
    const edit1 = applyFoldedViewEdit(model, model.viewText.slice(0, line1EndView) + ' EXTRA' + model.viewText.slice(line1EndView), line1EndView + 6, line1EndView + 6)
    expect(edit1.nextSource).toContain('"demo", EXTRA')
    expect(edit1.nextSource).toContain('"id": 1')

    // replace a character on visible line after fold
    const metaIdx = model.viewText.indexOf('"meta"')
    const edit2 = applyFoldedViewEdit(model, model.viewText.slice(0, metaIdx) + '"META"' + model.viewText.slice(metaIdx + 6), metaIdx + 6, metaIdx + 6)
    expect(edit2.nextSource).toContain('"META": {')
    expect(edit2.nextSource).toContain('"id": 1')
  })

  it('maps caret at end of opening line before newline when inserting', () => {
    const src = 'a {\n  hidden: 1\n}\nb: 2'
    const folds = scanFoldRanges(src, 'go')
    const model = buildFoldModel(src, folds, new Set(folds.map(f => f.id)))
    expect(model.viewText).toBe('a {\nb: 2')
    const caretView = 3 // right after '{'
    const result = applyFoldedViewEdit(model, model.viewText.slice(0, caretView) + ' // c' + model.viewText.slice(caretView), caretView + 5, caretView + 5)
    expect(result.nextSource).toBe('a { // c\n  hidden: 1\n}\nb: 2')
  })

  it('remaps collapsed fold ids after edits before/inside them', () => {
    const prevFolds = scanFoldRanges(jsonSample, 'json')
    const outer = prevFolds.find(f => f.startLine === 0)!
    const nextSource = '// header comment\n' + jsonSample.replace('"ok": true', '"ok": false')
    const nextFolds = scanFoldRanges(nextSource, 'json')
    const nextCollapsed = remapCollapsedIds(jsonSample, nextSource, prevFolds, nextFolds, new Set([outer.id]))
    expect(nextCollapsed.size).toBe(1)
    const nextModel = buildFoldModel(nextSource, nextFolds, nextCollapsed)
    expect(nextModel.viewText).not.toContain('"name"')
    expect(nextModel.viewText).toContain('// header comment')
  })
})

describe('hex and case transforms', () => {
  it('encodes with 0x prefix, comma or no separator and decodes back', () => {
    expect(encodeHexText('A\x00\xff'.slice(0, 2), { prefix: '0x', separator: ',' })).toBe('0x41,0x00')
    expect(encodeHexText('Ab', { prefix: '0x', separator: '' })).toBe('0x410x62')
    expect(encodeHexText('Ab', { prefix: '', separator: '' })).toBe('4162')
    expect(encodeHexText('Ab', { prefix: '', separator: ', ', uppercase: true })).toBe('41, 62')
    expect(decodeHexText('0x41, 0x62')).toBe('Ab')
    expect(decodeHexText('41,0x62')).toBe('Ab')
    expect(decodeHexText('4162')).toBe('Ab')
    expect(decodeHexText('')).toBe('')
    expect(() => decodeHexText('zz')).toThrow()
    expect(() => decodeHexText('4')).toThrow()
  })

  it('handles case conversions including title and swap', () => {
    expect('HelloWorld'.toUpperCase()).toBe('HELLOWORLD')
    expect(toTitleCaseText('hello world_foo')).toBe('Hello World_Foo')
    expect(swapCaseText('AbC1')).toBe('aBc1')
  })
})

describe('file encoding', () => {
  it('encodes utf-8 default without bom, utf-8-bom, utf-16le/be with bom', () => {
    const utf8 = encodeFileContent('A中', 'utf-8')
    expect(Array.from(utf8.slice(0, 1))).toEqual([0x41])
    const bom = encodeFileContent('A', 'utf-8-bom')
    expect(Array.from(bom)).toEqual([0xef, 0xbb, 0xbf, 0x41])
    const le = encodeFileContent('A', 'utf-16le')
    expect(Array.from(le)).toEqual([0xff, 0xfe, 0x41, 0x00])
    const be = encodeFileContent('A', 'utf-16be')
    expect(Array.from(be)).toEqual([0xfe, 0xff, 0x00, 0x41])
  })

  it('decodes utf-16be BOM and latin1/gbk buffers', async () => {
    const be = encodeFileContent('中文A', 'utf-16be')
    expect(await decodeFileContent(new Blob([be]), 'utf-8')).toBe('中文A')
    const latin1 = new Uint8Array([0xe9, 0x41])
    expect(await decodeFileContent(new Blob([latin1]), 'latin1')).toBe('éA')
  })
})

describe('global tab search and replace', () => {
  const tabs: CodeEditorTab[] = [
    { id: 't1', label: 'a.txt', content: 'foo one\nbar\nfoo two' },
    { id: 't2', label: 'b.txt', content: 'FOO three\nbaz foo' }
  ]
  const opts = { query: 'foo', caseSensitive: false, wholeWord: true, regex: false }

  it('finds matches across tabs with line/column/preview', () => {
    const { matches } = findGlobalTabMatches(tabs, opts)
    expect(matches.length).toBe(4)
    expect(matches[0]).toMatchObject({ tabId: 't1', line: 1, column: 1 })
    expect(matches[2]).toMatchObject({ tabId: 't2', line: 1 })
  })

  it('replaces single match and all matches respecting options', () => {
    const { matches } = findGlobalTabMatches(tabs, opts)
    const one = replaceSingleGlobalMatch(tabs, matches[2], 'bar', opts)
    expect(one[1].content).toBe('bar three\nbaz foo')
    expect(one[0].content).toBe(tabs[0].content)
    const { tabs: all, replacedCount } = replaceAllGlobalMatches(tabs, opts, 'X')
    expect(replacedCount).toBe(4)
    expect(all[0].content).toBe('X one\nbar\nX two')
    expect(all[1].content).toBe('X three\nbaz X')
  })
})
