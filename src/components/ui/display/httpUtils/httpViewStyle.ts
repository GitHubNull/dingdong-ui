/**
 * 视图展示共享常量与静态类名映射（禁止运行时拼接类名，统一静态表）。
 */
import type { HttpTokenType } from './httpTypes'

export const HTTP_LINE_HEIGHT = 20

/** 虚拟滚动启用阈值（行数） */
export const HTTP_VIRTUAL_THRESHOLD = 2000

export const TOKEN_CLASS: Record<HttpTokenType, string> = {
  method: 'g-http-view__tok--method',
  url: 'g-http-view__tok--url',
  protocol: 'g-http-view__tok--protocol',
  status: 'g-http-view__tok--status',
  'status-text': 'g-http-view__tok--status-text',
  'header-name': 'g-http-view__tok--header-name',
  'header-sep': 'g-http-view__tok--header-sep',
  'header-value': 'g-http-view__tok--header-value',
  'json-key': 'g-http-view__tok--json-key',
  'json-string': 'g-http-view__tok--json-string',
  'json-number': 'g-http-view__tok--json-number',
  'json-literal': 'g-http-view__tok--json-literal',
  'json-punct': 'g-http-view__tok--json-punct',
  'xml-decl': 'g-http-view__tok--xml-decl',
  'xml-comment': 'g-http-view__tok--xml-comment',
  'xml-cdata': 'g-http-view__tok--xml-cdata',
  'xml-tag': 'g-http-view__tok--xml-tag',
  'xml-attr-name': 'g-http-view__tok--xml-attr-name',
  'xml-attr-value': 'g-http-view__tok--xml-attr-value',
  'xml-text': 'g-http-view__tok--xml-text',
  'body-text': 'g-http-view__tok--body-text',
  text: 'g-http-view__tok--text'
}

export function tokenClass(type: HttpTokenType | null): string {
  return type === null ? 'g-http-view__tok--text' : TOKEN_CLASS[type]
}

export function gutterDigits(lineCount: number): number {
  return Math.max(2, String(Math.max(1, lineCount)).length)
}

/** 按最大行号位数计算紧凑行号槽宽（等宽数字 Nch + 内边距），避免固定宽度过宽或多位数挤压 */
export function gutterWidthStyle(lineCount: number, bookmarkable = false): Record<string, string> {
  const extra = bookmarkable ? '2.6rem' : '1rem'
  return { '--g-http-gutter-width': `calc(${gutterDigits(lineCount)}ch + ${extra})` }
}
