import { computed, ref, watch, type Ref } from 'vue'
import { buildFoldModel, lineNumberAt, mapSourceMatchesToView, remapCollapsedIds, type FoldModel } from './foldModel'
import { scanFoldRanges, type FoldRange } from './foldScanner'
import type { SearchMatch } from './search'

export interface CodeEditorFoldingContext {
  source: Ref<string>
  language: () => string
  enabled: () => boolean
  afterFoldChange: () => void
}

export function useCodeEditorFolding(ctx: CodeEditorFoldingContext) {
  const collapsedIds = ref<Set<string>>(new Set())

  const foldRanges = computed<FoldRange[]>(() => (ctx.enabled() ? scanFoldRanges(ctx.source.value, ctx.language()) : []))
  const foldModel = computed<FoldModel>(() => buildFoldModel(ctx.source.value, foldRanges.value, collapsedIds.value))
  const viewText = computed(() => foldModel.value.viewText)

  watch(ctx.source, (next, prev) => {
    if (!collapsedIds.value.size) return
    const nextIds = remapCollapsedIds(prev, next, scanFoldRanges(prev, ctx.language()), foldRanges.value, collapsedIds.value)
    collapsedIds.value = nextIds
  })

  const foldStates = computed<Record<number, 'open' | 'closed'>>(() => {
    const map: Record<number, 'open' | 'closed'> = {}
    for (const line0 of Object.keys(foldModel.value.foldsByStartLine)) {
      const l0 = Number(line0)
      map[l0 + 1] = collapsedStartSet().has(l0) ? 'closed' : 'open'
    }
    return map
  })

  function collapsedStartSet(): Set<number> {
    return new Set(foldModel.value.collapsedStartLines)
  }

  const foldedViewLines = computed<number[]>(() => {
    const result: number[] = []
    const visible = foldModel.value.visibleLineNumbers
    for (let i = 0; i < visible.length; i++) {
      const f = foldModel.value.foldsByStartLine[visible[i] - 1]
      if (f && collapsedIds.value.has(f.id)) result.push(i)
    }
    return result
  })

  function commitCollapsed(next: Set<string>): void {
    collapsedIds.value = next
    ctx.afterFoldChange()
  }

  function toggleFoldAtLine(line1: number): void {
    const fold = foldModel.value.foldsByStartLine[line1 - 1]
    if (!fold) return
    const next = new Set(collapsedIds.value)
    if (next.has(fold.id)) next.delete(fold.id)
    else next.add(fold.id)
    commitCollapsed(next)
  }

  function expandAll(): void {
    if (!collapsedIds.value.size) return
    commitCollapsed(new Set())
  }

  function collapseAll(): void {
    commitCollapsed(new Set(foldRanges.value.map(f => f.id)))
  }

  function clearFolds(): void {
    collapsedIds.value = new Set()
  }

  function expandForSourceRange(start: number, end: number): void {
    if (!collapsedIds.value.size) return
    const next = new Set(collapsedIds.value)
    let changed = false
    for (const f of foldRanges.value) {
      if (!next.has(f.id)) continue
      if (end > f.openOffset && start < f.endOffset) {
        next.delete(f.id)
        changed = true
      }
    }
    if (changed) commitCollapsed(next)
  }

  function mapMatches(matches: SearchMatch[]): { list: SearchMatch[]; indexMap: number[] } {
    const model = foldModel.value
    const list: SearchMatch[] = []
    const indexMap: number[] = []
    for (let i = 0; i < matches.length; i++) {
      const mapped = mapSourceMatchesToView([matches[i]], model)[0]
      if (mapped) {
        list.push(mapped)
        indexMap.push(i)
      }
    }
    return { list, indexMap }
  }

  function mapRange(range: { start: number; end: number; color?: string }): { start: number; end: number; color?: string } | null {
    const s = foldModel.value.toViewOffset(range.start)
    const e = foldModel.value.toViewOffset(range.end)
    if (e <= s && range.end > range.start) return null
    return { ...range, start: s, end: Math.max(s, e) }
  }

  function lineOfSourceOffset(offset: number): number {
    return lineNumberAt(ctx.source.value, offset)
  }

  return {
    collapsedIds,
    foldRanges,
    foldModel,
    viewText,
    foldStates,
    foldedViewLines,
    showFoldColumn: computed(() => ctx.enabled() && foldRanges.value.length > 0),
    toggleFoldAtLine,
    expandAll,
    collapseAll,
    clearFolds,
    expandForSourceRange,
    mapMatches,
    mapRange,
    lineOfSourceOffset
  }
}
