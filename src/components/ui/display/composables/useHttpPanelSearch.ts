import { computed, ref } from 'vue'
import { activeMatch as activeMatchOf, nextMatch, prevMatch, searchLines, DEFAULT_SEARCH_OPTIONS } from '../httpUtils/httpSearch'
import { splitTokensToLines } from '../httpUtils/httpHighlight'
import type { SearchOptions, SearchState } from '../httpUtils/httpTypes'

export interface HttpPanelSearchView {
  expandAll?: () => void
  scrollToLine?: (lineNumber: number) => void
  findNext?: () => void
  findPrevious?: () => void
}

/** 面板搜索编排：raw/pretty 走文本匹配，hex 视图自带字节搜索并回传结果计数 */
export function useHttpPanelSearch(options: {
  searchDefaults?: Partial<SearchOptions>
  isHex: () => boolean
  displayText: () => string
  getView: () => HttpPanelSearchView | undefined
  onChange: () => void
}) {
  const searchState = ref<SearchState>({
    query: '',
    options: { ...DEFAULT_SEARCH_OPTIONS, ...options.searchDefaults },
    matches: [],
    activeIndex: -1
  })
  const hexResults = ref({ count: 0, index: 0 })
  const autoScroll = ref(true)

  const matchCount = computed(() => options.isHex() ? hexResults.value.count : searchState.value.matches.length)
  const activeIndex = computed(() => options.isHex() ? hexResults.value.index : searchState.value.activeIndex)
  const activeMatch = computed(() => activeMatchOf(searchState.value))

  function reset(query = '', opts: SearchOptions = searchState.value.options): void {
    searchState.value = { query, options: opts, matches: [], activeIndex: -1 }
    hexResults.value = { count: 0, index: 0 }
  }

  function onSearch(query: string, opts: SearchOptions): void {
    if (query === '' || options.isHex()) {
      reset(query, opts)
      options.onChange()
      return
    }
    options.getView()?.expandAll?.()
    const lines = splitTokensToLines(options.displayText(), [])
    searchState.value = searchLines(lines, query, opts)
    scrollToActive()
    options.onChange()
  }

  function stepMatch(dir: 1 | -1): void {
    if (options.isHex()) {
      if (dir === 1) options.getView()?.findNext?.()
      else options.getView()?.findPrevious?.()
      return
    }
    const s = searchState.value
    if (s.matches.length === 0) return
    searchState.value = dir === 1 ? nextMatch(s) : prevMatch(s)
    scrollToActive()
    options.onChange()
  }

  function scrollToActive(): void {
    if (!autoScroll.value) return
    const m = activeMatch.value
    if (m) options.getView()?.scrollToLine?.(m.line)
  }

  function onHexResults(payload: { count: number; currentIndex: number }): void {
    hexResults.value = { count: payload.count, index: payload.currentIndex }
    options.onChange()
  }

  function reSearch(): void {
    if (searchState.value.query !== '') onSearch(searchState.value.query, searchState.value.options)
  }

  return { searchState, hexResults, autoScroll, matchCount, activeIndex, activeMatch, onSearch, stepMatch, onHexResults, reSearch }
}
