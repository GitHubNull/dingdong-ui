// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { activeMatch, buildSearchRegExp, nextMatch, prevMatch, searchLines } from '@/components/ui/display/httpUtils/httpSearch'
import { splitTokensToLines } from '@/components/ui/display/httpUtils/httpHighlight'
import type { SearchOptions } from '@/components/ui/display/httpUtils/httpTypes'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const OPTS: SearchOptions = { regex: false, caseSensitive: false, wholeWord: false }
const linesOf = (text: string) => splitTokensToLines(text, [])

describe('httpSearch', () => {
  it('buildSearchRegExp：非正则转义特殊字符', () => {
    const { regex } = buildSearchRegExp('a.b', OPTS)
    expect('a.b'.match(regex!)).toBeTruthy()
    expect('axb'.match(regex!)).toBeNull()
  })

  it('非法正则返回错误', () => {
    const { error } = buildSearchRegExp('([', { ...OPTS, regex: true })
    expect(error).toBeTruthy()
  })

  it('大小写与全词匹配', () => {
    const lines = linesOf('Hello hello HELLO\nshell hello')
    expect(searchLines(lines, 'hello', OPTS).matches).toHaveLength(4)
    expect(searchLines(lines, 'hello', { ...OPTS, caseSensitive: true }).matches).toHaveLength(2)
    // 全词：line1 的 hello 与 line2 的独立 hello 命中；shell 不含 hello
    expect(searchLines(lines, 'hello', { ...OPTS, caseSensitive: true, wholeWord: true }).matches).toHaveLength(2)
    expect(searchLines(lines, 'hell', { ...OPTS, wholeWord: true }).matches).toHaveLength(0)
  })

  it('匹配位置含正确行号与列', () => {
    const lines = linesOf('ab\ncd\nef')
    const state = searchLines(lines, 'd', OPTS)
    expect(state.matches[0]).toMatchObject({ line: 2, column: 1 })
    expect(state.matches[0].start).toBe(4)
  })

  it('正则模式匹配', () => {
    const lines = linesOf('id=123 id=abc')
    const state = searchLines(lines, 'id=\\d+', { ...OPTS, regex: true })
    expect(state.matches).toHaveLength(1)
  })

  it('next/prev 循环环绕', () => {
    const state = searchLines(linesOf('a a a'), 'a', OPTS)
    expect(state.activeIndex).toBe(0)
    expect(nextMatch(state).activeIndex).toBe(1)
    expect(prevMatch(state).activeIndex).toBe(2)
    expect(prevMatch(nextMatch(state)).activeIndex).toBe(0)
  })

  it('activeMatch 取当前匹配；无匹配返回 null', () => {
    const state = searchLines(linesOf('a a'), 'a', OPTS)
    expect(activeMatch(state)).toMatchObject({ start: 0 })
    expect(activeMatch(searchLines(linesOf('xyz'), 'q', OPTS))).toBeNull()
  })

  it('空查询返回空匹配且无错误', () => {
    const state = searchLines(linesOf('abc'), '', OPTS)
    expect(state.matches).toEqual([])
    expect(state.error).toBeUndefined()
  })

  it('非法正则在 searchLines 中落到 error', () => {
    const state = searchLines(linesOf('abc'), '([', { ...OPTS, regex: true })
    expect(state.error).toBeTruthy()
    expect(state.matches).toEqual([])
  })
})
