import { ref, watch } from 'vue'
import type { CodeEditorHighlightRange } from '../../types/form'
import { adjustHighlightRanges } from './highlightRanges'

export interface EditorHighlightsContext {
  propsHighlights: () => CodeEditorHighlightRange[] | undefined
  emitHighlights: (highlights: CodeEditorHighlightRange[]) => void
}

export function useEditorHighlights(ctx: EditorHighlightsContext) {
  const localHighlights = ref<CodeEditorHighlightRange[]>((ctx.propsHighlights() || []).map(range => ({ ...range })))

  watch(ctx.propsHighlights, list => {
    if (list) localHighlights.value = list.map(range => ({ ...range }))
  }, { deep: true })

  function commit(next: CodeEditorHighlightRange[]): void {
    localHighlights.value = next
    ctx.emitHighlights(next.map(range => ({ ...range })))
  }

  function addSelectionHighlight(start: number, end: number, color: string): void {
    if (end <= start) return
    const remaining = localHighlights.value
      .filter(range => range.end <= start || range.start >= end)
      .map(range => ({ ...range }))
    remaining.push({ start, end, color })
    remaining.sort((a, b) => a.start - b.start)
    commit(remaining)
  }

  function overlaps(range: CodeEditorHighlightRange, start: number, end: number): boolean {
    if (start === end) return range.start <= start && range.end >= start
    return range.start < end && range.end > start
  }

  function hasHighlightAt(start: number, end: number): boolean {
    return localHighlights.value.some(range => overlaps(range, start, end))
  }

  function removeInRange(start: number, end: number): void {
    const next = localHighlights.value.filter(range => !overlaps(range, start, end))
    if (next.length !== localHighlights.value.length) commit(next.map(range => ({ ...range })))
  }

  function applyTextChange(previousText: string, nextText: string): void {
    if (!localHighlights.value.length || previousText === nextText) return
    const adjusted = adjustHighlightRanges(localHighlights.value, previousText, nextText)
    const changed = adjusted.length !== localHighlights.value.length ||
      adjusted.some((range, index) => {
        const current = localHighlights.value[index]
        return !current || current.start !== range.start || current.end !== range.end || (current.color || '') !== (range.color || '')
      })
    if (!changed) return
    localHighlights.value = adjusted
    ctx.emitHighlights(adjusted.map(range => ({ ...range })))
  }

  return {
    localHighlights,
    addSelectionHighlight,
    removeInRange,
    hasHighlightAt,
    applyTextChange
  }
}
