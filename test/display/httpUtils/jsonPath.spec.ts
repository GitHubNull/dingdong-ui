// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { evalJsonPath, parseJsonPath } from '@/components/ui/display/httpUtils/jsonPath'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const DATA = {
  store: {
    book: [
      { title: 'A', price: 8, tags: ['x', 'y'] },
      { title: 'B', price: 12 }
    ],
    bicycle: { color: 'red' }
  },
  'weird key': 1
}

describe('jsonPath', () => {
  it('$ 根返回整体', () => {
    const r = evalJsonPath(DATA, '$')
    expect(r.ok).toBe(true)
    expect(r.values).toEqual([DATA])
  })

  it('.key 子键与链式', () => {
    expect(evalJsonPath(DATA, '$.store.bicycle.color').values).toEqual(['red'])
  })

  it("['key'] 支持含空格键", () => {
    expect(evalJsonPath(DATA, "$['weird key']").values).toEqual([1])
    expect(evalJsonPath(DATA, '$["weird key"]').values).toEqual([1])
  })

  it('[0] 索引与负数索引', () => {
    expect(evalJsonPath(DATA, '$.store.book[0].title').values).toEqual(['A'])
    expect(evalJsonPath(DATA, '$.store.book[-1].title').values).toEqual(['B'])
  })

  it('[*] 与 .* 通配', () => {
    expect(evalJsonPath(DATA, '$.store.book[*].title').values).toEqual(['A', 'B'])
    const r = evalJsonPath(DATA, '$.store.*')
    expect(r.values).toHaveLength(2)
  })

  it('..key 递归下降跨层级收集', () => {
    expect(evalJsonPath(DATA, '$..price').values).toEqual([8, 12])
    expect(evalJsonPath(DATA, '$..color').values).toEqual(['red'])
  })

  it('[?(@.field == v)] 过滤：字符串与数字', () => {
    expect(evalJsonPath(DATA, "$.store.book[?(@.title == 'B')].price").values).toEqual([12])
    expect(evalJsonPath(DATA, '$.store.book[?(@.price == 8)].title').values).toEqual(['A'])
  })

  it('[?(@.field != v)] 反向过滤', () => {
    expect(evalJsonPath(DATA, "$.store.book[?(@.title != 'A')].title").values).toEqual(['B'])
  })

  it('无匹配返回空数组而非错误', () => {
    const r = evalJsonPath(DATA, '$.store.magazine')
    expect(r.ok).toBe(true)
    expect(r.values).toEqual([])
  })

  it('非法表达式矩阵：均返回 ok:false', () => {
    const bad = ['', 'store.book', '$.store.', '$..', '$[', '$[abc]', '$..book[', '$.a b', '$.store.book[?(@.x = 1)]']
    for (const expr of bad) {
      const r = evalJsonPath(DATA, expr)
      expect(r.ok, `表达式应非法: ${expr}`).toBe(false)
      expect(r.error).toBeTruthy()
    }
  })

  it('parseJsonPath 合法表达式不报错', () => {
    for (const expr of ['$', '$.a', "$['a b']", '$[0]', '$..a', '$.a[*]', "$.a[?(@.b=='c')]"]) {
      expect(parseJsonPath(expr).ok, `表达式应合法: ${expr}`).toBe(true)
    }
  })
})
