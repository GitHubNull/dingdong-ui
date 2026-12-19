// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { extractContentType, sniffContentType } from '@/components/ui/display/httpUtils/httpSniff'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const JSON_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=utf-8\r\n\r\n{"a":1}'
const XML_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: application/xml\r\n\r\n<root><a/></root>'
const HTML_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<html><body>hi</body></html>'
const TEXT_RESP = 'HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n\r\nhello world'

describe('httpSniff', () => {
  it('extractContentType 大小写不敏感并 trim', () => {
    expect(extractContentType('CONTENT-TYPE:  application/json \r')).toBe('application/json')
    expect(extractContentType('Host: a.com')).toBeUndefined()
  })

  it('headers Content-Type 优先于内容探测', () => {
    // body 是合法 JSON 但 header 声明 text/plain → 仍按 header 判定为 text
    const resp = 'HTTP/1.1 200 OK\nContent-Type: text/plain\n\n{"a":1}'
    expect(sniffContentType(resp).type).toBe('text')
  })

  it('application/json → pretty；+json 后缀也识别', () => {
    expect(sniffContentType(JSON_RESP)).toEqual({ type: 'json', suggestedView: 'pretty' })
    const v = 'HTTP/1.1 200 OK\nContent-Type: application/vnd.api+json\n\n{"a":1}'
    expect(sniffContentType(v).type).toBe('json')
  })

  it('application/xml → pretty；text/html → render', () => {
    expect(sniffContentType(XML_RESP)).toEqual({ type: 'xml', suggestedView: 'pretty' })
    expect(sniffContentType(HTML_RESP)).toEqual({ type: 'html', suggestedView: 'render' })
  })

  it('显式 contentType 参数优先于 headers', () => {
    expect(sniffContentType(TEXT_RESP, 'application/json').type).toBe('json')
  })

  it('无 header 时内容探测：JSON / XML / HTML', () => {
    expect(sniffContentType('{"a":1}').type).toBe('json')
    expect(sniffContentType('[1,2,3]').type).toBe('json')
    expect(sniffContentType('<?xml version="1.0"?><root/>').type).toBe('xml')
    expect(sniffContentType('<root><a/></root>').type).toBe('xml')
    expect(sniffContentType('<!DOCTYPE html><html></html>').type).toBe('html')
    expect(sniffContentType('<html><body/></html>').type).toBe('html')
  })

  it('非法 JSON 不判为 json', () => {
    expect(sniffContentType('{broken').type).toBe('text')
  })

  it('二进制内容 → hex', () => {
    const binary = 'HTTP/1.1 200 OK\r\n\r\n' + String.fromCharCode(0, 1, 2, 3, 4, 5, 6, 7, 8, 9)
    expect(sniffContentType(binary)).toEqual({ type: 'binary', suggestedView: 'hex' })
  })

  it('纯文本 → raw', () => {
    expect(sniffContentType(TEXT_RESP)).toEqual({ type: 'text', suggestedView: 'raw' })
  })
})
