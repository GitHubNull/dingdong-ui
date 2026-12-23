import type { FoldRange } from './foldScanner'
import type { SearchMatch } from './search'

interface FoldSegment {
  viewStart: number
  viewEnd: number
  srcStart: number
  srcEnd: number
  kind: 'line' | 'nl'
}

export interface FoldModel {
  source: string
  viewText: string
  /** 渲染的原始 1 起行号列表（与 textarea 内行一一对应） */
  visibleLineNumbers: number[]
  /** 每个可见行的原始 0 起行号对应的行高查找用原始 1 起行号 */
  visibleCount: number
  /** startLine（0 起）为 key 的折叠项，仅含可折叠且当前未折叠状态无关的全量候选 */
  foldsByStartLine: Record<number, FoldRange>
  /** 已折叠（隐藏后续行）的 0 起 startLine 集合 */
  collapsedStartLines: number[]
  /** 可见视图行索引（0 起）-> 是否处于折叠头行 */
  foldableViewLine: Record<number, boolean>
  fromViewOffset: (viewOffset: number) => number
  toViewOffset: (sourceOffset: number) => number
  sourceToLine: (sourceOffset: number) => number
}

export function computeLineStarts(text: string): number[] {
  const starts = [0]
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1)
  return starts
}

export function lineNumberAt(text: string, offset: number): number {
  const target = Math.max(0, Math.min(text.length, offset))
  const starts = computeLineStarts(text)
  let low = 0
  let high = starts.length - 1
  while (low < high) {
    const mid = Math.floor((low + high + 1) / 2)
    if (starts[mid] <= target) low = mid
    else high = mid - 1
  }
  return low + 1
}

export function buildFoldModel(source: string, folds: FoldRange[], collapsedIds: ReadonlySet<string>): FoldModel {
  const lines = source.split('\n')
  const starts = computeLineStarts(source)
  const hidden = new Uint8Array(lines.length)
  const foldsByStartLine: Record<number, FoldRange> = {}
  const collapsedStartLines: number[] = []

  for (const fold of folds) {
    if (fold.startLine >= 0 && fold.startLine < lines.length) {
      const existing = foldsByStartLine[fold.startLine]
      if (!existing || fold.endLine > existing.endLine) foldsByStartLine[fold.startLine] = fold
    }
    if (!collapsedIds.has(fold.id)) continue
    if (fold.endLine <= fold.startLine || fold.startLine < 0) continue
    const last = Math.min(lines.length - 1, fold.endLine)
    for (let l = fold.startLine + 1; l <= last; l++) hidden[l] = 1
    collapsedStartLines.push(fold.startLine)
  }
  collapsedStartLines.sort((a, b) => a - b)

  const segments: FoldSegment[] = []
  const viewParts: string[] = []
  const visibleLineNumbers: number[] = []
  const foldableViewLine: Record<number, boolean> = {}
  let viewPos = 0
  let prevVisibleLine = -1

  for (let l = 0; l < lines.length; l++) {
    if (hidden[l]) continue
    const lineText = lines[l]
    if (prevVisibleLine >= 0) {
      const nlViewStart = viewPos
      viewParts.push('\n')
      viewPos += 1
      segments.push({
        viewStart: nlViewStart,
        viewEnd: viewPos,
        srcStart: starts[prevVisibleLine] + lines[prevVisibleLine].length,
        srcEnd: starts[l],
        kind: 'nl'
      })
    }
    const lineIndexInView = visibleLineNumbers.length
    if (foldsByStartLine[l]) foldableViewLine[lineIndexInView] = true
    visibleLineNumbers.push(l + 1)
    const lineViewStart = viewPos
    viewParts.push(lineText)
    viewPos += lineText.length
    segments.push({ viewStart: lineViewStart, viewEnd: viewPos, srcStart: starts[l], srcEnd: starts[l] + lineText.length, kind: 'line' })
    prevVisibleLine = l
  }

  const viewText = viewParts.join('')

  const fromViewOffset = (rawOffset: number): number => {
    const offset = Math.max(0, Math.min(viewText.length, rawOffset))
    if (!segments.length) return 0
    let low = 0
    let high = segments.length - 1
    while (low < high) {
      const mid = Math.ceil((low + high) / 2)
      if (segments[mid].viewStart <= offset) low = mid
      else high = mid - 1
    }
    const seg = segments[low]
    if (seg.kind === 'nl') return offset <= seg.viewStart ? seg.srcStart : seg.srcEnd
    return Math.min(seg.srcEnd, seg.srcStart + (offset - seg.viewStart))
  }

  const toViewOffset = (rawOffset: number): number => {
    const offset = Math.max(0, Math.min(source.length, rawOffset))
    if (!segments.length) return 0
    let low = 0
    let high = segments.length - 1
    while (low < high) {
      const mid = Math.ceil((low + high) / 2)
      if (segments[mid].srcStart <= offset) low = mid
      else high = mid - 1
    }
    const seg = segments[low]
    if (seg.kind === 'nl') return offset >= seg.srcEnd ? seg.viewEnd : seg.viewStart
    return seg.viewStart + Math.min(seg.viewEnd - seg.viewStart, offset - seg.srcStart)
  }

  return {
    source,
    viewText,
    visibleLineNumbers,
    visibleCount: visibleLineNumbers.length,
    foldsByStartLine,
    collapsedStartLines,
    foldableViewLine,
    fromViewOffset,
    toViewOffset,
    sourceToLine: (offset) => lineNumberAt(source, offset)
  }
}

/** 将源坐标搜索匹配映射到折叠后视图坐标（完全落入隐藏区的匹配跳过；跨边界匹配裁剪到可见段） */
export function mapSourceMatchesToView(matches: SearchMatch[], model: FoldModel): SearchMatch[] {
  const result: SearchMatch[] = []
  for (const m of matches) {
    if (m.end <= m.start) {
      result.push({ start: model.toViewOffset(m.start), end: model.toViewOffset(m.end) })
      continue
    }
    const s = model.toViewOffset(m.start)
    const e = model.toViewOffset(m.end)
    if (e > s) result.push({ start: s, end: e })
  }
  return result
}

/** 编辑视图后把 diff 回写到完整源文本，返回新源文本与新源选区 */
export function applyFoldedViewEdit(
  prevModel: FoldModel,
  nextViewText: string,
  viewSelStart: number,
  viewSelEnd: number
): { nextSource: string; selStart: number; selEnd: number } {
  const prevView = prevModel.viewText
  let prefix = 0
  const maxPrefix = Math.min(prevView.length, nextViewText.length)
  while (prefix < maxPrefix && prevView[prefix] === nextViewText[prefix]) prefix++
  let suffix = 0
  while (
    suffix < prevView.length - prefix &&
    suffix < nextViewText.length - prefix &&
    prevView[prevView.length - 1 - suffix] === nextViewText[nextViewText.length - 1 - suffix]
  ) suffix++

  const srcEditStart = prevModel.fromViewOffset(prefix)
  const srcEditEnd = prevModel.fromViewOffset(prevView.length - suffix)
  const inserted = nextViewText.slice(prefix, nextViewText.length - suffix)
  const nextSource = prevModel.source.slice(0, srcEditStart) + inserted + prevModel.source.slice(srcEditEnd)
  const selStart = srcEditStart + Math.max(0, Math.min(inserted.length, viewSelStart - prefix))
  const selEnd = srcEditStart + Math.max(0, Math.min(inserted.length, viewSelEnd - prefix))
  return { nextSource, selStart, selEnd: Math.max(selStart, selEnd) }
}

/** 源编辑（粘贴/外部替换/撤销等）后按偏移平移保留仍有效的折叠 id */
export function remapCollapsedIds(
  prevSource: string,
  nextSource: string,
  prevFolds: FoldRange[],
  nextFolds: FoldRange[],
  collapsedIds: ReadonlySet<string>
): Set<string> {
  if (prevSource === nextSource) return new Set(collapsedIds)
  const prevById = new Map(prevFolds.map(f => [f.id, f]))
  let prefix = 0
  const maxPrefix = Math.min(prevSource.length, nextSource.length)
  while (prefix < maxPrefix && prevSource[prefix] === nextSource[prefix]) prefix++
  let suffix = 0
  while (
    suffix < prevSource.length - prefix &&
    suffix < nextSource.length - prefix &&
    prevSource[prevSource.length - 1 - suffix] === nextSource[nextSource.length - 1 - suffix]
  ) suffix++
  const prevEnd = prevSource.length - suffix
  const nextEnd = nextSource.length - suffix
  const delta = nextEnd - prevEnd
  const mapOffset = (off: number): number => {
    if (off >= prevEnd) return off + delta
    if (off <= prefix) return off
    return Math.max(prefix, Math.min(nextEnd, off))
  }

  const nextById = new Set(nextFolds.map(f => f.id))
  const result = new Set<string>()
  for (const oldId of collapsedIds) {
    if (nextById.has(oldId)) {
      result.add(oldId)
      continue
    }
    const oldFold = prevById.get(oldId)
    if (!oldFold) continue
    const approxOpen = mapOffset(oldFold.openOffset)
    let best: FoldRange | null = null
    for (const candidate of nextFolds) {
      if (!best || Math.abs(candidate.openOffset - approxOpen) < Math.abs(best.openOffset - approxOpen)) best = candidate
    }
    if (best) result.add(best.id)
  }
  return result
}
