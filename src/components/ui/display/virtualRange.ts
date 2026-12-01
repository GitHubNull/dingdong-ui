/**
 * GVirtualScroller 窗口区间纯计算。
 * 固定 itemSize 的 O(1) 路径；orientation=both 时 items 为二维数组（行虚拟 + 横向原生滚动）。
 */

export interface VirtualRangeInput {
  scrollOffset: number
  viewportSize: number
  itemSize: number
  numItems: number
  numToleratedItems?: number
}

export interface VirtualRange {
  first: number
  last: number
  start: number
  end: number
  paddingStart: number
  paddingEnd: number
  totalSize: number
}

export function computeVirtualRange(input: VirtualRangeInput): VirtualRange {
  const { scrollOffset, viewportSize, itemSize, numItems } = input
  if (numItems <= 0 || itemSize <= 0) {
    return { first: 0, last: -1, start: 0, end: 0, paddingStart: 0, paddingEnd: 0, totalSize: 0 }
  }
  const visibleCount = Math.max(1, Math.ceil(viewportSize / itemSize))
  const tolerated = input.numToleratedItems ?? Math.ceil(visibleCount / 2)
  const offset = Math.max(0, scrollOffset)
  const first = Math.min(numItems - 1, Math.max(0, Math.floor(offset / itemSize) - tolerated))
  const last = Math.min(numItems - 1, Math.ceil((offset + viewportSize) / itemSize) + tolerated)
  return {
    first,
    last,
    start: first,
    end: last + 1,
    paddingStart: first * itemSize,
    paddingEnd: Math.max(0, (numItems - last - 1) * itemSize),
    totalSize: numItems * itemSize
  }
}

/** lazy 模式下按 step 对齐加载区间 */
export function alignRangeToStep(range: VirtualRange, step: number, numItems: number): { first: number; last: number } {
  if (step <= 0 || range.last < range.first) return { first: range.first, last: range.last }
  const first = Math.floor(range.first / step) * step
  const last = Math.min(numItems - 1, Math.ceil((range.last + 1) / step) * step - 1)
  return { first, last }
}

export function defaultNumToleratedItems(viewportSize: number, itemSize: number): number {
  if (itemSize <= 0) return 0
  return Math.ceil(Math.max(1, Math.ceil(viewportSize / itemSize)) / 2)
}
