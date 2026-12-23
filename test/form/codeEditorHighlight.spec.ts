// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { normalizeLanguage, tokenize, tokenizeFlat, tokensToLines } from '@/components/ui/form/codeEditor/highlight'
import { buildLinePieces } from '@/components/ui/form/codeEditor/renderPieces'

function pairs(code: string, language: string): { text: string; type: string }[] {
  return tokenizeFlat(code, language).map(token => ({ text: code.slice(token.start, token.end), type: token.type }))
}

function hasToken(list: { text: string; type: string }[], text: string, type: string): boolean {
  return list.some(token => token.text === text && token.type === type)
}

describe('code editor language normalization', () => {
  it('maps aliases and falls back to text', () => {
    expect(normalizeLanguage(undefined)).toBe('text')
    expect(normalizeLanguage('javascript')).toBe('js')
    expect(normalizeLanguage('TS')).toBe('js')
    expect(normalizeLanguage('golang')).toBe('go')
    expect(normalizeLanguage('py')).toBe('python')
    expect(normalizeLanguage('vue3')).toBe('vue')
    expect(normalizeLanguage('svg')).toBe('xml')
    expect(normalizeLanguage('unknown')).toBe('text')
    expect(tokenizeFlat('plain text', 'text')).toEqual([])
  })
})

describe('code editor tokenizers', () => {
  it('highlights JavaScript keywords, strings, numbers, comments, templates and regex', () => {
    const code = 'const total = 12 // count\nfunction greet(name) {\n  return "hi " + obj.prop\n}\n/* block\ncomment */\nconst re = /ab+c/gi\nconst s = `a\nb`\ntrue'
    const list = pairs(code, 'js')
    expect(hasToken(list, 'const', 'keyword')).toBe(true)
    expect(hasToken(list, '12', 'number')).toBe(true)
    expect(hasToken(list, '// count', 'comment')).toBe(true)
    expect(hasToken(list, 'function', 'keyword')).toBe(true)
    expect(hasToken(list, 'greet', 'function')).toBe(true)
    expect(hasToken(list, '"hi "', 'string')).toBe(true)
    expect(hasToken(list, 'prop', 'property')).toBe(true)
    expect(hasToken(list, '/* block\ncomment */', 'comment')).toBe(true)
    expect(hasToken(list, '/ab+c/gi', 'regexp')).toBe(true)
    expect(hasToken(list, '`a\nb`', 'string')).toBe(true)
    expect(hasToken(list, 'true', 'boolean')).toBe(true)

    const lines = tokenize(code, 'js')
    expect(lines.length).toBe(10)
    expect(lines[4]).toEqual([{ start: 0, end: 8, type: 'comment' }])
    expect(lines[5]).toEqual([{ start: 0, end: 10, type: 'comment' }])
  })

  it('highlights Go keywords, functions, comments and raw strings', () => {
    const code = 'package main\nfunc add(a int) int {\n  s := `raw\nstring`\n  // note\n  return a\n}'
    const list = pairs(code, 'go')
    expect(hasToken(list, 'package', 'keyword')).toBe(true)
    expect(hasToken(list, 'func', 'keyword')).toBe(true)
    expect(hasToken(list, 'add', 'function')).toBe(true)
    expect(hasToken(list, '`raw\nstring`', 'string')).toBe(true)
    expect(hasToken(list, '// note', 'comment')).toBe(true)
    expect(hasToken(list, 'return', 'keyword')).toBe(true)
  })

  it('highlights Python decorators, keywords, triple strings and constants', () => {
    const code = '@cache\ndef greet(name):\n    """multi\n    line"""\n    # comment\n    ok = True\n    return f"hi {name}"\nclass Foo:\n    pass'
    const list = pairs(code, 'python')
    expect(hasToken(list, '@cache', 'meta')).toBe(true)
    expect(hasToken(list, 'def', 'keyword')).toBe(true)
    expect(hasToken(list, 'greet', 'function')).toBe(true)
    expect(hasToken(list, '"""multi\n    line"""', 'string')).toBe(true)
    expect(hasToken(list, '# comment', 'comment')).toBe(true)
    expect(hasToken(list, 'True', 'boolean')).toBe(true)
    expect(hasToken(list, 'f"hi {name}"', 'string')).toBe(true)
    expect(hasToken(list, 'class', 'keyword')).toBe(true)
    expect(hasToken(list, 'Foo', 'function')).toBe(true)
    expect(hasToken(list, 'pass', 'keyword')).toBe(true)
  })

  it('highlights CSS selectors, properties, values, functions and at-rules', () => {
    const code = '.btn, #id { color: #fff; background: url("a.png"); margin: 10px; } /* c */ @media screen { }'
    const list = pairs(code, 'css')
    expect(hasToken(list, 'btn', 'selector')).toBe(true)
    expect(hasToken(list, 'id', 'selector')).toBe(true)
    expect(hasToken(list, 'color', 'property')).toBe(true)
    expect(hasToken(list, '#fff', 'number')).toBe(true)
    expect(hasToken(list, 'background', 'property')).toBe(true)
    expect(hasToken(list, 'url', 'function')).toBe(true)
    expect(hasToken(list, '"a.png"', 'string')).toBe(true)
    expect(hasToken(list, '10px', 'number')).toBe(true)
    expect(hasToken(list, '/* c */', 'comment')).toBe(true)
    expect(hasToken(list, '@media', 'keyword')).toBe(true)
    expect(hasToken(list, 'margin', 'property')).toBe(true)
  })

  it('highlights JSON keys, strings, numbers and booleans', () => {
    const code = '{"name": "value", "count": 12, "ok": true, "list": [1, 2]}'
    const list = pairs(code, 'json')
    expect(hasToken(list, '"name"', 'property')).toBe(true)
    expect(hasToken(list, '"value"', 'string')).toBe(true)
    expect(hasToken(list, '"count"', 'property')).toBe(true)
    expect(hasToken(list, '12', 'number')).toBe(true)
    expect(hasToken(list, 'true', 'boolean')).toBe(true)
    expect(hasToken(list, '{', 'punctuation')).toBe(true)
  })

  it('highlights HTML tags, attributes, comments and embedded script/style in Vue', () => {
    const html = '<div class="box" id=main data-x="1"><!-- note --><span>hi</span></div>'
    const list = pairs(html, 'html')
    expect(hasToken(list, 'div', 'tag')).toBe(true)
    expect(hasToken(list, 'class', 'attr')).toBe(true)
    expect(hasToken(list, '"box"', 'string')).toBe(true)
    expect(hasToken(list, 'id', 'attr')).toBe(true)
    expect(hasToken(list, 'main', 'string')).toBe(true)
    expect(hasToken(list, 'data-x', 'attr')).toBe(true)
    expect(hasToken(list, '<!-- note -->', 'comment')).toBe(true)
    expect(hasToken(list, 'span', 'tag')).toBe(true)

    const vue = '<template><p :class="cls">{{ msg }}</p></template><script setup lang="ts">const x = 1</script><style scoped>.a { color: red; }</style>'
    const vueList = pairs(vue, 'vue')
    expect(hasToken(vueList, 'template', 'tag')).toBe(true)
    expect(hasToken(vueList, ':class', 'attr')).toBe(true)
    expect(hasToken(vueList, '{{ msg }}', 'meta')).toBe(true)
    expect(hasToken(vueList, 'const', 'keyword')).toBe(true)
    expect(hasToken(vueList, 'scoped', 'attr')).toBe(true)
    expect(hasToken(vueList, 'color', 'property')).toBe(true)

    const xml = '<root attr="v"><child/></root>'
    const xmlList = pairs(xml, 'xml')
    expect(hasToken(xmlList, 'root', 'tag')).toBe(true)
    expect(hasToken(xmlList, 'attr', 'attr')).toBe(true)
    expect(hasToken(xmlList, '"v"', 'string')).toBe(true)
  })

  it('maps absolute offsets into per-line tokens', () => {
    const code = 'ab /*x\ny*/ cd'
    const lines = tokensToLines(code, tokenizeFlat(code, 'js'))
    expect(lines.length).toBe(2)
    expect(lines[0]).toEqual([{ start: 3, end: 6, type: 'comment' }])
    expect(lines[1]).toEqual([{ start: 0, end: 3, type: 'comment' }])
  })
})

describe('code editor highlight pieces', () => {
  it('merges tokens and search matches with active highlight', () => {
    const pieces = buildLinePieces('let  x', [{ start: 0, end: 3, type: 'keyword' }], [{ start: 5, end: 6, active: true }], false, 2)
    expect(pieces.map(piece => piece.text).join('')).toBe('let  x')
    expect(pieces[0].className).toContain('gce-hl__tok--keyword')
    const xPiece = pieces.find(piece => piece.text === 'x')!
    expect(xPiece.className).toContain('gce-hl__mark--active')
  })

  it('renders invisible spaces, tabs and active marks', () => {
    const pieces = buildLinePieces('a\t b', [], [{ start: 1, end: 3, active: false }], true, 2)
    expect(pieces.map(piece => piece.text).join('')).toBe('a→·b')
    const marker = pieces.find(piece => piece.text === '→·')!
    expect(marker.className).toContain('gce-hl__invisible')
    expect(marker.className).toContain('gce-hl__mark')
    expect(buildLinePieces('', [], [], true, 2)).toEqual([])
  })
})

describe('code editor HTTP message highlighting', () => {
  it('highlights request line, headers, continuation and JSON body', () => {
    const code = 'POST /api/users?verbose=true HTTP/1.1\nHost: api.example.com\nContent-Type: application/json; charset=utf-8\nX-Trace: abc\n  continued\n\n{\n  "name": "Alice",\n  "active": true\n}'
    const list = pairs(code, 'http')
    expect(hasToken(list, 'POST', 'keyword')).toBe(true)
    expect(hasToken(list, '/api/users?verbose=true', 'string')).toBe(true)
    expect(hasToken(list, 'HTTP/1.1', 'meta')).toBe(true)
    expect(hasToken(list, 'Host', 'property')).toBe(true)
    expect(hasToken(list, 'api.example.com', 'string')).toBe(true)
    expect(hasToken(list, 'Content-Type', 'property')).toBe(true)
    expect(hasToken(list, 'application/json; charset=utf-8', 'string')).toBe(true)
    expect(hasToken(list, 'continued', 'string')).toBe(true)
    expect(hasToken(list, '"name"', 'property')).toBe(true)
    expect(hasToken(list, '"Alice"', 'string')).toBe(true)
    expect(hasToken(list, 'true', 'boolean')).toBe(true)
    expect(normalizeLanguage('http')).toBe('http')
    expect(normalizeLanguage('http-message')).toBe('http')
  })

  it('highlights response status line and sniffs HTML / XML / plain bodies', () => {
    const htmlCode = 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nServer: nginx\n\n<!DOCTYPE html>\n<html><body>Hi</body></html>'
    const htmlList = pairs(htmlCode, 'http')
    expect(hasToken(htmlList, '200', 'number')).toBe(true)
    expect(hasToken(htmlList, 'OK', 'keyword')).toBe(true)
    expect(hasToken(htmlList, 'Server', 'property')).toBe(true)
    expect(hasToken(htmlList, 'nginx', 'string')).toBe(true)
    expect(hasToken(htmlList, 'html', 'tag')).toBe(true)

    const xmlCode = 'HTTP/1.1 201 Created\n\n<result ok="true">done</result>'
    expect(hasToken(pairs(xmlCode, 'http'), 'result', 'tag')).toBe(true)
    expect(hasToken(pairs(xmlCode, 'http'), 'ok', 'attr')).toBe(true)

    const plainCode = 'GET /health HTTP/1.1\nHost: localhost\n\nplain text body'
    const plain = pairs(plainCode, 'http')
    expect(hasToken(plain, 'GET', 'keyword')).toBe(true)
    expect(hasToken(plain, 'Host', 'property')).toBe(true)
    expect(plain.some(token => token.text.includes('plain text'))).toBe(false)
  })
})
