// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { evalXPath, parseXPath, serializeXml } from '@/components/ui/display/httpUtils/xPath'
import { parseXml } from '@/components/ui/display/httpUtils/httpFoldTree'
import { jsonPathOfNode, pathOfNode, xPathOfNode } from '@/components/ui/display/httpUtils/httpPathOfNode'
import { buildJsonPretty, buildXmlPretty } from '@/components/ui/display/httpUtils/httpFoldTree'
import type { XmlNode } from '@/components/ui/display/httpUtils/httpTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const XML = '<store><book id="1"><title>A</title></book><book id="2"><title>B</title></book><bicycle><color>red</color></bicycle></store>'
const root = (): XmlNode => {
  const r = parseXml(XML)
  if (!r.ok || !r.root) throw new Error(r.error)
  return r.root
}

describe('xPath', () => {
  it('/store/book 直接子级', () => {
    const r = evalXPath(root(), '/store/book')
    expect(r.ok).toBe(true)
    expect(r.values).toHaveLength(2)
    expect((r.values[0] as XmlNode).children[0].text).toBe('A')
  })

  it('//title 任意深度', () => {
    const r = evalXPath(root(), '//title')
    expect(r.values).toHaveLength(2)
    const r2 = evalXPath(root(), '//color')
    expect(r2.values).toHaveLength(1)
  })

  it('[n] 1 基索引', () => {
    const r = evalXPath(root(), '/store/book[2]')
    expect(r.values).toHaveLength(1)
    expect((r.values[0] as XmlNode).attributes.id).toBe('2')
  })

  it("[@attr='v'] 属性谓词", () => {
    const r = evalXPath(root(), "/store/book[@id='2']/title")
    expect(r.values).toHaveLength(1)
    expect((r.values[0] as XmlNode).text).toBe('B')
  })

  it('* 通配与 text() 末尾', () => {
    const r = evalXPath(root(), '/store/*')
    expect(r.values).toHaveLength(3)
    const t = evalXPath(root(), '/store/book[1]/title/text()')
    expect(t.values).toEqual(['A'])
  })

  it('无匹配返回空数组', () => {
    expect(evalXPath(root(), '/store/magazine').values).toEqual([])
  })

  it('非法表达式矩阵：均返回 ok:false', () => {
    const bad = ['', 'store/book', '/store//', '/store/book[', '/store/book[abc]', '/a/text()/b', '/']
    for (const expr of bad) {
      expect(evalXPath(root(), expr).ok, `表达式应非法: ${expr}`).toBe(false)
    }
  })

  it('parseXPath 合法表达式通过', () => {
    for (const expr of ['/a', '//a', '/a/b[1]', "/a[@x='y']", '/a/*/text()']) {
      expect(parseXPath(expr).ok, `表达式应合法: ${expr}`).toBe(true)
    }
  })

  it('serializeXml 往返结构', () => {
    const text = serializeXml(root())
    const again = parseXml(text)
    expect(again.ok).toBe(true)
    expect(again.root!.children).toHaveLength(3)
  })
})

describe('httpPathOfNode', () => {
  it('JSON 节点反推 JSONPath', () => {
    const pretty = buildJsonPretty('{"store":{"book":[{"title":"A"}]}}')
    const book = pretty.nodes.find(n => n.key === 'book')!
    expect(jsonPathOfNode(book)).toBe('$.store.book')
    const store = pretty.nodes.find(n => n.key === 'store')!
    expect(pathOfNode(store, 'json')).toBe('$.store')
  })

  it('JSON 数组元素（数字路径段）反推 [n]', () => {
    const pretty = buildJsonPretty('[["a"],["b"]]')
    const inner = pretty.nodes.find(n => n.depth === 1)!
    expect(jsonPathOfNode(inner)).toBe('$[0]')
  })

  it('特殊键用括号记法并转义引号', () => {
    const pretty = buildJsonPretty('{"a b":{"c":1}}')
    const node = pretty.nodes.find(n => n.key === 'a b')!
    expect(jsonPathOfNode(node)).toBe("$['a b']")
  })

  it('XML 节点反推 XPath（带 1 基索引）', () => {
    const pretty = buildXmlPretty('<store><book/><book/></store>')
    const rootNode = pretty.nodes.find(n => n.key === 'store')!
    expect(xPathOfNode(rootNode)).toBe('/store[1]')
    expect(pathOfNode(rootNode, 'xml')).toBe('/store[1]')
  })
})
