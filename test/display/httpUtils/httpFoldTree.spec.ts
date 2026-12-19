// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  buildJsonPretty,
  buildXmlPretty,
  collapseAll,
  nodeAtLine,
  parseXml,
  rootNodes,
  visibleLines
} from '@/components/ui/display/httpUtils/httpFoldTree'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('httpFoldTree JSON', () => {
  it('pretty print 对象：行数、缩进、尾逗号', () => {
    const r = buildJsonPretty('{"a":1,"b":{"c":2}}')
    expect(r.ok).toBe(true)
    expect(r.lines.map(l => l.text)).toEqual([
      '{',
      '  "a": 1,',
      '  "b": {',
      '    "c": 2',
      '  }',
      '}'
    ])
  })

  it('折叠节点记录 openLine/closeLine/path/kind', () => {
    const r = buildJsonPretty('{"a":1,"b":{"c":2},"d":[3,4]}')
    expect(r.nodes).toHaveLength(3)
    const root = r.nodes.find(n => n.depth === 0)!
    expect(root.kind).toBe('object')
    expect(root.openLine).toBe(1)
    expect(root.closeLine).toBe(r.lines.length)
    const bNode = r.nodes.find(n => n.key === 'b')!
    expect(bNode.path).toEqual(['b'])
    const dNode = r.nodes.find(n => n.key === 'd')!
    expect(dNode.kind).toBe('array')
    const children = root.children.map(c => c.key)
    expect(children).toContain('b')
    expect(children).toContain('d')
    expect(rootNodes(r.nodes)).toEqual([root])
  })

  it('visibleLines 折叠后跳过 (openLine, closeLine] 区间', () => {
    const r = buildJsonPretty('{"a":1,"b":{"c":2},"d":3}')
    const bNode = r.nodes.find(n => n.key === 'b')!
    const visible = visibleLines(r.lines, r.nodes, new Set([bNode.id]))
    const visibleNumbers = visible.map(l => l.lineNumber)
    expect(visibleNumbers).not.toContain(bNode.openLine + 1)
    expect(visibleNumbers).toContain(bNode.openLine)
    expect(visibleNumbers).toContain(1)
  })

  it('nodeAtLine 命中 openLine；collapseAll 覆盖全部可折叠节点', () => {
    const r = buildJsonPretty('{"a":{"b":{}}}')
    const inner = r.nodes.find(n => n.key === 'a')!
    expect(nodeAtLine(r.nodes, inner.openLine)?.id).toBe(inner.id)
    const all = collapseAll(r.nodes)
    expect(all.size).toBe(r.nodes.length)
    expect(visibleLines(r.lines, r.nodes, all).map(l => l.lineNumber)).toEqual([1])
  })

  it('非法 JSON 返回 ok:false 且带 error', () => {
    const r = buildJsonPretty('{broken')
    expect(r.ok).toBe(false)
    expect(r.error).toBeTruthy()
  })

  it('数组根节点与数组元素路径（数字索引）', () => {
    const r = buildJsonPretty('[[1],[2]]')
    expect(r.ok).toBe(true)
    const inner = r.nodes.find(n => n.kind === 'array' && n.depth === 1)
    expect(inner).toBeDefined()
    expect(inner!.path).toEqual([0])
  })

  it('行模型带 token 高亮（json-key）', () => {
    const r = buildJsonPretty('{"a":1}')
    const keyLine = r.lines.find(l => l.text.includes('"a"'))!
    expect(keyLine.tokens.some(t => t.type === 'json-key')).toBe(true)
  })
})

describe('httpFoldTree XML', () => {
  it('parseXml 构建树：属性/子节点/文本', () => {
    const r = parseXml('<root a="1"><child>text</child></root>')
    expect(r.ok).toBe(true)
    expect(r.root!.name).toBe('root')
    expect(r.root!.attributes.a).toBe('1')
    expect(r.root!.children[0].name).toBe('child')
    expect(r.root!.children[0].text).toBe('text')
  })

  it('闭合不匹配/未闭合/多根 报错', () => {
    expect(parseXml('<a></b>').ok).toBe(false)
    expect(parseXml('<a>').ok).toBe(false)
    expect(parseXml('<a/><b/>').ok).toBe(false)
    expect(parseXml('').ok).toBe(false)
  })

  it('buildXmlPretty：无子元素单行输出，有子元素折叠', () => {
    const r = buildXmlPretty('<root><a>1</a><b><c/></b></root>')
    expect(r.ok).toBe(true)
    expect(r.lines.map(l => l.text)).toEqual([
      '<root>',
      '  <a>1</a>',
      '  <b>',
      '    <c></c>',
      '  </b>',
      '</root>'
    ])
    expect(r.nodes.map(n => n.key)).toContain('root')
    expect(r.nodes.map(n => n.key)).toContain('b')
  })

  it('XML 路径带同名 1 基索引', () => {
    const r = buildXmlPretty('<root><item>1</item><item>2</item></root>')
    const root = r.nodes.find(n => n.key === 'root')!
    expect(root.path).toEqual(['root[1]'])
  })

  it('自闭合标签与声明/注释跳过', () => {
    const r = parseXml('<?xml version="1.0"?><!-- c --><root><a/></root>')
    expect(r.ok).toBe(true)
    expect(r.root!.children[0].name).toBe('a')
  })
})
