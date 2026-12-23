import { ref } from 'vue'
import { computeHttpReplace, type HttpReplaceRequest, type TextRange } from '../httpUtils/httpReplace'
import type { SearchOptions } from '../httpUtils/httpTypes'

export interface HttpMessageReplaceOptions {
  contentText: () => string
  resolveSelection: () => TextRange | null
  activeStart: () => number | null
  applyContent: (nextContent: string) => void
  onSearched: (query: string, options: SearchOptions) => void
}

/** 报文替换编排：计算纯文本替换 → 回写报文（emit update:message）→ 刷新搜索匹配并维护连续替换游标 */
export function useHttpMessageReplace(options: HttpMessageReplaceOptions) {
  const selectionRange = ref<TextRange | null>(null)
  const cursorOffset = ref<number | null>(null)
  const lastReplaceCount = ref(0)
  let lastSig = ''

  function resetCursor(): void {
    cursorOffset.value = null
    selectionRange.value = null
  }

  function runReplace(req: HttpReplaceRequest): number {
    const sig = JSON.stringify([req.query, req.replacement, req.options, req.scope])
    if (sig !== lastSig) {
      lastSig = sig
      cursorOffset.value = null
      if (req.scope === 'all') selectionRange.value = null
    }
    if (req.scope === 'selection') {
      const fresh = options.resolveSelection()
      if (fresh) selectionRange.value = fresh
    }
    const result = computeHttpReplace({
      text: options.contentText(),
      query: req.query,
      replacement: req.replacement,
      options: req.options,
      scope: req.scope,
      action: req.action,
      selection: req.scope === 'selection' ? selectionRange.value : null,
      cursor: cursorOffset.value,
      activeStart: options.activeStart()
    })
    lastReplaceCount.value = result.count
    if (result.count === 0) return 0

    cursorOffset.value = result.cursor
    if (req.scope === 'selection') selectionRange.value = result.selection
    options.applyContent(result.text)
    options.onSearched(req.query, req.options)
    return result.count
  }

  return { runReplace, resetCursor, selectionRange, cursorOffset, lastReplaceCount }
}
