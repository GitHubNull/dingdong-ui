import type { HttpHighlightPreset, HttpHighlightRange } from './httpTypes'

export const DEFAULT_HTTP_HIGHLIGHT_COLOR = 'rgb(var(--c-yellow-200, 254 240 138) / 0.85)'

/** 普通底色 6 色 + 荧光笔色 6 色 */
export const HTTP_HIGHLIGHT_PRESETS: HttpHighlightPreset[] = [
  { key: 'gray', kind: 'normal', value: 'rgb(var(--c-gray-200, 229 231 235) / 0.95)' },
  { key: 'blue', kind: 'normal', value: 'rgb(var(--c-blue-200, 191 219 254) / 0.85)' },
  { key: 'green', kind: 'normal', value: 'rgb(var(--c-green-200, 187 247 208) / 0.85)' },
  { key: 'amber', kind: 'normal', value: 'rgb(var(--c-amber-200, 253 230 138) / 0.85)' },
  { key: 'red', kind: 'normal', value: 'rgb(var(--c-red-200, 254 202 202) / 0.9)' },
  { key: 'violet', kind: 'normal', value: 'rgb(var(--c-violet-200, 221 214 254) / 0.85)' },
  { key: 'yellow', kind: 'fluorescent', value: 'rgb(var(--c-yellow-300, 253 224 71) / 0.7)' },
  { key: 'green', kind: 'fluorescent', value: 'rgb(var(--c-green-300, 134 239 172) / 0.7)' },
  { key: 'cyan', kind: 'fluorescent', value: 'rgb(var(--c-cyan-300, 103 232 249) / 0.7)' },
  { key: 'pink', kind: 'fluorescent', value: 'rgb(var(--c-pink-300, 249 168 212) / 0.7)' },
  { key: 'orange', kind: 'fluorescent', value: 'rgb(var(--c-orange-300, 253 186 116) / 0.7)' },
  { key: 'violet', kind: 'fluorescent', value: 'rgb(var(--c-violet-300, 196 181 253) / 0.7)' }
]

export const NORMAL_HIGHLIGHT_PRESETS = HTTP_HIGHLIGHT_PRESETS.filter(p => p.kind === 'normal')
export const FLUORESCENT_HIGHLIGHT_PRESETS = HTTP_HIGHLIGHT_PRESETS.filter(p => p.kind === 'fluorescent')

/** 规范行文本序列的行首偏移（每行以 \n 分隔） */
export function computeLineStarts(texts: string[]): number[] {
  const starts: number[] = new Array(texts.length)
  let offset = 0
  for (let i = 0; i < texts.length; i++) {
    starts[i] = offset
    offset += texts[i].length + 1
  }
  return starts
}

export interface LineHighlightSegment {
  start: number
  end: number
  color: string
}

/** 计算单行（给定全局规范起始偏移与长度）内的不重叠高亮段 */
export function lineHighlightSegments(
  ranges: HttpHighlightRange[],
  lineStartOffset: number,
  lineLength: number
): LineHighlightSegment[] {
  if (!ranges.length || lineLength <= 0) return []
  const lineEnd = lineStartOffset + lineLength
  const sorted = ranges
    .map(r => ({
      start: Math.max(lineStartOffset, Math.min(lineEnd, Math.floor(r.start))),
      end: Math.max(lineStartOffset, Math.min(lineEnd, Math.floor(r.end))),
      color: r.color || DEFAULT_HTTP_HIGHLIGHT_COLOR
    }))
    .filter(r => r.end > r.start)
    .sort((a, b) => a.start - b.start || a.end - b.end)
  const result: LineHighlightSegment[] = []
  for (const r of sorted) {
    const last = result[result.length - 1]
    const start = last && r.start < lineStartOffset + last.end ? lineStartOffset + last.end : r.start
    if (r.end <= start) continue
    result.push({ start: start - lineStartOffset, end: r.end - lineStartOffset, color: r.color })
  }
  return result
}

/** 判断选中文本是否为可打印文本（非空且不含二进制控制字符） */
export function isPrintableSelection(text: string): boolean {
  if (!text || !text.trim()) return false
  return !/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(text)
}

const SKIP_CLASSES = ['g-http-view__fold-toggle', 'g-http-view__fold-ellipsis', 'g-http-view__eol']

function shouldSkipElement(el: Element): boolean {
  return SKIP_CLASSES.some(cls => el.classList.contains(cls))
}

/** 累计容器内 [0, targetOffset) 或 (textNode, offset) 之前的可见正文字符数 */
function countTextBefore(node: Node, targetNode: Node, targetOffset: number, state: { done: boolean }): number {
  if (state.done) return 0
  if (node.nodeType === Node.TEXT_NODE) {
    const len = (node.textContent ?? '').length
    if (node === targetNode) {
      state.done = true
      return Math.max(0, Math.min(len, targetOffset))
    }
    return len
  }
  if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return 0
  if (node.nodeType === 1 && shouldSkipElement(node as Element)) {
    if (node === targetNode || node.contains(targetNode)) state.done = true
    return 0
  }
  let total = 0
  if (node === targetNode) {
    const children = node.childNodes
    const limit = Math.min(targetOffset, children.length)
    for (let i = 0; i < limit; i++) {
      const child = children[i]
      if (child.nodeType === 1 && shouldSkipElement(child as Element)) continue
      total += countTextBefore(child, targetNode, targetOffset, state)
    }
    state.done = true
    return total
  }
  for (let i = 0; i < node.childNodes.length; i++) {
    if (state.done) break
    total += countTextBefore(node.childNodes[i], targetNode, targetOffset, state)
  }
  return total
}

function fullLineLength(lineEl: HTMLElement): number {
  let sum = 0
  const visit = (n: Node): void => {
    if (n.nodeType === 1 && shouldSkipElement(n as Element)) return
    if (n.nodeType === Node.TEXT_NODE) { sum += (n.textContent ?? '').length; return }
    n.childNodes.forEach(visit)
  }
  visit(lineEl)
  return sum
}

export interface ResolvedDomPoint {
  lineNumber: number
  col: number
}

function closestRow(node: Node, root: HTMLElement): HTMLElement | null {
  let cur: Node | null = node
  while (cur && cur !== root) {
    if (cur.nodeType === 1) {
      const el = cur as HTMLElement
      if (el.classList.contains('g-http-view__row') && el.dataset.line) return el
    }
    cur = cur.parentNode
  }
  return null
}

function lineElementOf(row: HTMLElement): HTMLElement | null {
  return row.querySelector<HTMLElement>('.g-http-view__line')
}

/** 将 DOM 点 (container, offset) 解析为报文展示行号与行内字符列 */
export function resolveDomPoint(container: Node, offset: number, root: HTMLElement): ResolvedDomPoint | null {
  if (!root.contains(container) && container !== root) return null
  let row = closestRow(container, root)
  if (!row) {
    if (container.nodeType !== 1) return null
    const children = container.childNodes
    const before = offset > 0 ? children[Math.min(offset, children.length) - 1] : null
    const after = offset < children.length ? children[offset] : null
    const candidate = (after && rowInside(after)) || (before && rowInside(before))
    if (!candidate) return null
    row = candidate
  }
  const lineNumber = Number(row.dataset.line)
  const lineEl = lineElementOf(row)
  if (!Number.isFinite(lineNumber) || !lineEl) return null
  if (closestRow(container, root) !== row) {
    // container 在 row 外层（如行间容器）：按 childNodes 位置判定行前或行后
    return { lineNumber, col: offset === 0 ? 0 : fullLineLength(lineEl) }
  }
  return { lineNumber, col: countTextBefore(lineEl, container, offset, { done: false }) }
}

function rowInside(node: Node): HTMLElement | null {
  if (node.nodeType !== 1) return null
  const el = node as HTMLElement
  if (el.classList.contains('g-http-view__row') && el.dataset.line) return el
  return el.querySelector<HTMLElement>('.g-http-view__row')
}

/** 由 DOM Selection 解析规范文本偏移区间（跳过行号槽/折叠按钮等） */
export function resolveDomSelectionRange(
  root: HTMLElement,
  selection: Selection | null,
  lineStartOf: (lineNumber: number) => number | undefined
): { start: number; end: number } | null {
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null
  const range = selection.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer) && root !== range.commonAncestorContainer) return null
  const a = resolveDomPoint(range.startContainer, range.startOffset, root)
  const b = resolveDomPoint(range.endContainer, range.endOffset, root)
  if (!a || !b) return null
  const sa = lineStartOf(a.lineNumber)
  const sb = lineStartOf(b.lineNumber)
  if (sa === undefined || sb === undefined) return null
  const start = sa + a.col
  const end = sb + b.col
  return end > start ? { start, end } : null
}
