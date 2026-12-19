// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { splitHeadBody, tokenizeHttpMessage, tokenizeJson, tokenizeXml } from '@/components/ui/display/httpUtils/httpTokenizer'
import { splitTokensToLines } from '@/components/ui/display/httpUtils/httpHighlight'
import type { HttpToken, HttpTokenType } from '@/components/ui/display/httpUtils/httpTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const types = (tokens: { type: HttpTokenType }[]) => tokens.map(t => t.type)

describe('httpTokenizer', () => {
  describe('splitHeadBody', () => {
    it('\\r\\n\\r\\n 分段', () => {
      const { head, body, bodyOffset } = splitHeadBody('GET / HTTP/1.1\r\nHost: a\r\n\r\nBODY')
      expect(head).toBe('GET / HTTP/1.1\r\nHost: a')
      expect(body).toBe('BODY')
      expect(bodyOffset).toBe('GET / HTTP/1.1\r\nHost: a\r\n\r\n'.length)
    })

    it('\\n\\n 分段与无 body 场景', () => {
      expect(splitHeadBody('GET / HTTP/1.1\nHost: a\n\nB').body).toBe('B')
      const noBody = splitHeadBody('GET / HTTP/1.1')
      expect(noBody.body).toBe('')
      expect(noBody.head).toBe('GET / HTTP/1.1')
    })
  })

  describe('请求行与 headers', () => {
    it('请求行切出 method/url/protocol', () => {
      const tokens = tokenizeHttpMessage('GET /api/x HTTP/1.1', { kind: 'request' })
      expect(types(tokens)).toEqual(['method', 'url', 'protocol'])
      expect(tokens[0].text).toBe('GET')
      expect(tokens[1].text).toBe('/api/x')
      expect(tokens[2].text).toBe('HTTP/1.1')
    })

    it('响应行切出 protocol/status/status-text', () => {
      const tokens = tokenizeHttpMessage('HTTP/1.1 404 Not Found', { kind: 'response' })
      expect(types(tokens)).toEqual(['protocol', 'status', 'status-text'])
      expect(tokens[1].text).toBe('404')
    })

    it('header 行切出 name/sep/value；无冒号行降级 text', () => {
      const tokens = tokenizeHttpMessage('GET / HTTP/1.1\nHost: example.com\nbroken line', { kind: 'request' })
      const headerTokens = tokens.filter(t => t.type.startsWith('header') || t.type === 'text')
      expect(types(headerTokens)).toEqual(['header-name', 'header-sep', 'header-value', 'text'])
      expect(headerTokens[2].text).toBe(' example.com')
    })
  })

  describe('JSON body', () => {
    it('key/string/number/literal/punct 分词正确', () => {
      const out: HttpToken[] = []
      tokenizeJson('{"a": 1, "b": "x", "c": true, "d": null}', 0, out)
      const byType = (t: HttpTokenType) => out.filter(o => o.type === t).map(o => o.text)
      expect(byType('json-key')).toEqual(['"a"', '"b"', '"c"', '"d"'])
      expect(byType('json-number')).toEqual(['1'])
      expect(byType('json-string')).toEqual(['"x"'])
      expect(byType('json-literal')).toEqual(['true', 'null'])
      expect(byType('json-punct')).toContain('{')
    })

    it('数组内字符串不误判为 key', () => {
      const out: HttpToken[] = []
      tokenizeJson('["a", "b"]', 0, out)
      expect(out.filter(o => o.type === 'json-key')).toHaveLength(0)
      expect(out.filter(o => o.type === 'json-string').map(o => o.text)).toEqual(['"a"', '"b"'])
    })

    it('转义引号不提前终止字符串；未闭合串容错', () => {
      const out: HttpToken[] = []
      tokenizeJson('{"a": "x\\"y"}', 0, out)
      expect(out.find(o => o.type === 'json-string')?.text).toBe('"x\\"y"')
      const out2: HttpToken[] = []
      tokenizeJson('{"a": "unclosed', 0, out2)
      expect(out2.some(o => o.type === 'json-string')).toBe(true)
    })

    it('body 为 JSON 时全报文 tokenize 内嵌高亮且偏移正确', () => {
      const tokens = tokenizeHttpMessage('HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"a":1}', { kind: 'response' })
      const key = tokens.find(t => t.type === 'json-key')
      expect(key?.text).toBe('"a"')
      expect('HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"a":1}'.slice(key!.start, key!.end)).toBe('"a"')
    })
  })

  describe('XML body', () => {
    it('标签/属性/文本/注释/声明/CDATA 分词', () => {
      const out: HttpToken[] = []
      tokenizeXml('<?xml version="1.0"?><!-- c --><root a="v"><![CDATA[<x>]]>text</root>', 0, out)
      const ts = types(out)
      expect(ts).toContain('xml-decl')
      expect(ts).toContain('xml-comment')
      expect(ts).toContain('xml-cdata')
      expect(ts).toContain('xml-tag')
      expect(out.find(o => o.type === 'xml-attr-name')?.text).toBe('a')
      expect(out.find(o => o.type === 'xml-attr-value')?.text).toBe('"v"')
      expect(out.find(o => o.type === 'xml-text')?.text).toBe('text')
    })
  })

  describe('splitTokensToLines', () => {
    it('跨行 token 被拆分到各行且行内偏移正确', () => {
      const content = 'line1\nline2'
      const lines = splitTokensToLines(content, [{ type: 'body-text', text: content, start: 0, end: content.length }])
      expect(lines).toHaveLength(2)
      expect(lines[0].tokens[0]).toMatchObject({ text: 'line1', start: 0, end: 5 })
      expect(lines[1].tokens[0]).toMatchObject({ text: 'line2', start: 0, end: 5 })
      expect(lines[0].lineNumber).toBe(1)
      expect(lines[1].lineNumber).toBe(2)
    })

    it('空内容返回一行空行', () => {
      const lines = splitTokensToLines('', [])
      expect(lines).toHaveLength(1)
      expect(lines[0].text).toBe('')
    })
  })
})
