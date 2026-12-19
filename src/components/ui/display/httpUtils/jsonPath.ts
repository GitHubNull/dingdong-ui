/**
 * JSONPath 子集求值器（自实现，无第三方依赖）。
 * 支持：$ 根、.key / ['key'] 子键、[0] 索引、[*] / .* 通配、..key 递归下降、
 *      [?(@.field == 'v')] 等值过滤（== / !=，值支持字符串/数字/true/false/null）。
 * 非法表达式返回 { ok:false, error }，不抛异常。
 */
import type { PathEvalResult } from './httpTypes'

type Step =
  | { type: 'child'; key: string }
  | { type: 'index'; index: number }
  | { type: 'wildcard' }
  | { type: 'recursive'; key: string }
  | { type: 'filter'; field: string; op: '==' | '!='; value: unknown }

interface ParseResult {
  ok: boolean
  steps?: Step[]
  error?: string
}

export function parseJsonPath(expr: string): ParseResult {
  const steps: Step[] = []
  let i = 0
  const n = expr.length

  if (expr[i] !== '$') return { ok: false, error: '表达式必须以 $ 开头' }
  i++

  while (i < n) {
    if (expr.startsWith('..', i)) {
      i += 2
      const m = /^[A-Za-z_$][\w$-]*/.exec(expr.slice(i))
      if (!m) return { ok: false, error: `.. 后缺少键名（位置 ${i}）` }
      steps.push({ type: 'recursive', key: m[0] })
      i += m[0].length
      continue
    }
    if (expr[i] === '.') {
      i++
      if (expr[i] === '*') {
        steps.push({ type: 'wildcard' })
        i++
        continue
      }
      const m = /^[A-Za-z_$][\w$-]*/.exec(expr.slice(i))
      if (!m) return { ok: false, error: `. 后缺少键名（位置 ${i}）` }
      steps.push({ type: 'child', key: m[0] })
      i += m[0].length
      continue
    }
    if (expr[i] === '[') {
      const end = findBracketEnd(expr, i)
      if (end === -1) return { ok: false, error: `缺少 ]（位置 ${i}）` }
      const inner = expr.slice(i + 1, end).trim()
      const step = parseBracket(inner, i)
      if ('error' in step) return { ok: false, error: step.error }
      steps.push(step.step)
      i = end + 1
      continue
    }
    return { ok: false, error: `无法解析的字符 "${expr[i]}"（位置 ${i}）` }
  }

  return { ok: true, steps }
}

function findBracketEnd(expr: string, start: number): number {
  let depth = 0
  let quote: string | null = null
  for (let i = start; i < expr.length; i++) {
    const c = expr[i]
    if (quote) {
      if (c === quote && expr[i - 1] !== '\\') quote = null
      continue
    }
    if (c === "'" || c === '"') {
      quote = c
      continue
    }
    if (c === '[') depth++
    if (c === ']') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

function parseBracket(inner: string, pos: number): { step: Step } | { error: string } {
  if (inner === '*') return { step: { type: 'wildcard' } }
  if (/^-?\d+$/.test(inner)) return { step: { type: 'index', index: parseInt(inner, 10) } }
  const strMatch = /^'([^']*)'$|^"([^"]*)"$/.exec(inner)
  if (strMatch) return { step: { type: 'child', key: strMatch[1] ?? strMatch[2] } }
  const filterMatch = /^\?\(\s*@\.([\w$-]+)\s*(==|!=)\s*(.+?)\s*\)$/.exec(inner)
  if (filterMatch) {
    const value = parseLiteral(filterMatch[3])
    if (!value.ok) return { error: `过滤值无法解析（位置 ${pos}）` }
    return { step: { type: 'filter', field: filterMatch[1], op: filterMatch[2] as '==' | '!=', value: value.value } }
  }
  return { error: `无法解析的括号段 [${inner}]（位置 ${pos}）` }
}

function parseLiteral(text: string): { ok: boolean; value?: unknown } {
  const t = text.trim()
  const strMatch = /^'([^']*)'$|^"([^"]*)"$/.exec(t)
  if (strMatch) return { ok: true, value: strMatch[1] ?? strMatch[2] }
  if (t === 'true') return { ok: true, value: true }
  if (t === 'false') return { ok: true, value: false }
  if (t === 'null') return { ok: true, value: null }
  if (/^-?\d+(\.\d+)?$/.test(t)) return { ok: true, value: parseFloat(t) }
  return { ok: false }
}

export function evalJsonPath(data: unknown, expr: string): PathEvalResult {
  const parsed = parseJsonPath(expr)
  if (!parsed.ok || !parsed.steps) return { ok: false, values: [], error: parsed.error }

  let current: unknown[] = [data]
  for (const step of parsed.steps) {
    const next: unknown[] = []
    for (const value of current) {
      applyStep(value, step, next)
    }
    current = next
  }
  return { ok: true, values: current }
}

function applyStep(value: unknown, step: Step, out: unknown[]): void {
  switch (step.type) {
    case 'child':
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        const v = (value as Record<string, unknown>)[step.key]
        if (v !== undefined) out.push(v)
      }
      break
    case 'index':
      if (Array.isArray(value)) {
        const idx = step.index < 0 ? value.length + step.index : step.index
        if (idx >= 0 && idx < value.length) out.push(value[idx])
      }
      break
    case 'wildcard':
      if (Array.isArray(value)) out.push(...value)
      else if (value !== null && typeof value === 'object') out.push(...Object.values(value))
      break
    case 'recursive':
      collectRecursive(value, step.key, out)
      break
    case 'filter':
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
            const field = (item as Record<string, unknown>)[step.field]
            const eq = field === step.value
            if (step.op === '==' ? eq : !eq) out.push(item)
          }
        }
      }
      break
  }
}

function collectRecursive(value: unknown, key: string, out: unknown[]): void {
  if (value === null || typeof value !== 'object') return
  if (Array.isArray(value)) {
    for (const item of value) collectRecursive(item, key, out)
    return
  }
  const record = value as Record<string, unknown>
  if (record[key] !== undefined) out.push(record[key])
  for (const v of Object.values(record)) collectRecursive(v, key, out)
}
