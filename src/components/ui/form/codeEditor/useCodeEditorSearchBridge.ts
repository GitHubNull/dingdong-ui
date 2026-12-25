import { computed, nextTick, type ComputedRef, type Ref } from 'vue'
import type { CodeEditorTab } from '../../types/form'
import { useEditorSearch } from './useEditorSearch'
import { useCodeEditorFolding } from './useCodeEditorFolding'
import { useCodeEditorGlobalSearch } from './useCodeEditorGlobalSearch'
import { crPositions, toTaText, viewToTaOffset } from './eolCoords'
import type { SearchMatch } from './search'

export interface SearchBridgePane {
  scrollRangeIntoView: (viewOffset: number) => void
}

export interface CodeEditorSearchBridgeContext {
  value: Ref<string>
  getSelection: () => { start: number; end: number }
  applyEdit: (nextValue: string, start: number, end: number, kind?: string) => void
  updateActiveLine: () => void
  textareaRef: Ref<HTMLTextAreaElement | undefined>
  activePane: ComputedRef<SearchBridgePane | undefined>
  folding: ReturnType<typeof useCodeEditorFolding>
  tabsEnabled: ComputedRef<boolean>
  tabs: Ref<CodeEditorTab[]>
  activeTabId: Ref<string>
  switchTab: (id: string) => void
  replaceTabs: (tabs: CodeEditorTab[]) => void
  focusPanelInput: (kind: 'search' | 'replace') => void
}

export function useCodeEditorSearchBridge(ctx: CodeEditorSearchBridgeContext) {
  function revealSourceRange(start: number, end: number, shouldScroll = true): void {
    ctx.folding.expandForSourceRange(start, end)
    void nextTick(() => {
      const el = ctx.textareaRef.value
      if (!el) return
      const model = ctx.folding.foldModel.value
      // textarea 处于 LF 坐标系：写值与选区偏移都按 \r\n 归一化换算
      const crs = crPositions(model.viewText)
      const taText = toTaText(model.viewText)
      if (el.value !== taText) el.value = taText
      const vs = viewToTaOffset(crs, model.toViewOffset(start))
      const ve = viewToTaOffset(crs, model.toViewOffset(end))
      el.setSelectionRange(vs, ve)
      if (shouldScroll) ctx.activePane.value?.scrollRangeIntoView(vs)
      ctx.updateActiveLine()
    })
  }

  const search = useEditorSearch({
    value: ctx.value,
    getSelection: ctx.getSelection,
    selectRange: revealSourceRange,
    applyEdit: (nextValue, start, end) => ctx.applyEdit(nextValue, start, end, 'edit')
  })
  const {
    open: searchOpen, collapsed: searchCollapsed, pinned: searchPinned, query: searchQuery,
    replacement: searchReplacement, caseSensitive: searchCaseSensitive, wholeWord: searchWholeWord,
    regex: searchRegex, inSelection: searchInSelection, currentIndex: searchCurrentIndex,
    matchCount: searchMatchCount, regexError: searchRegexError,
    selectionRequired: searchSelectionRequired, openPanel: openSearchPanel, closePanel: closeSearchPanel,
    setInSelection
  } = search

  const globalSearch = useCodeEditorGlobalSearch({
    tabs: ctx.tabs,
    enabled: () => ctx.tabsEnabled.value,
    activeTabId: ctx.activeTabId,
    query: search.query, caseSensitive: search.caseSensitive, wholeWord: search.wholeWord, regex: search.regex,
    switchTab: id => ctx.switchTab(id),
    revealInActiveTab: (s, e) => revealSourceRange(s, e, true),
    expandSourceRange: (s, e) => ctx.folding.expandForSourceRange(s, e),
    applyTabsAndEditor: (nextTabs, activeContent, caret) => {
      ctx.replaceTabs(nextTabs)
      if (activeContent !== undefined) ctx.applyEdit(activeContent, caret, caret, 'edit')
    }
  })

  const editorMatches = computed<{ list: SearchMatch[]; index: number }>(() => {
    if (!searchOpen.value) return { list: [], index: -1 }
    if (globalSearch.isActive.value) {
      const mapped = ctx.folding.mapMatches(globalSearch.activeTabMatches.value.map(m => ({ ...m })))
      return { list: mapped.list, index: mapped.indexMap.indexOf(globalSearch.activeTabCurrentIndex.value) }
    }
    const mapped = ctx.folding.mapMatches(search.matches.value)
    return { list: mapped.list, index: mapped.indexMap.indexOf(search.currentIndex.value) }
  })

  function onSearchNext(): void { if (globalSearch.isActive.value) globalSearch.navigate(1); else search.next() }
  function onSearchPrev(): void { if (globalSearch.isActive.value) globalSearch.navigate(-1); else search.prev() }
  function onSearchReplace(): void { if (globalSearch.isActive.value) globalSearch.replaceCurrent(searchReplacement.value); else search.replaceCurrent() }
  function onSearchReplaceAll(): void { if (globalSearch.isActive.value) globalSearch.replaceAll(searchReplacement.value); else search.replaceAll() }

  function onUpdateAllTabs(active: boolean): void {
    globalSearch.allTabs.value = active
    if (active) {
      if (searchInSelection.value) setInSelection(false)
      if (globalSearch.matchCount.value) globalSearch.selectMatch(0)
    }
  }

  function closeSearch(): void {
    closeSearchPanel()
    globalSearch.allTabs.value = false
  }

  function openSearchWithFocus(focus: 'search' | 'replace' = 'search'): void {
    openSearchPanel()
    void nextTick(() => ctx.focusPanelInput(focus))
  }

  function toggleSearchPanel(): void {
    if (searchOpen.value) closeSearch()
    else openSearchWithFocus('search')
  }

  return {
    searchOpen, searchCollapsed, searchPinned, searchQuery, searchReplacement,
    searchCaseSensitive, searchWholeWord, searchRegex, searchInSelection, searchCurrentIndex,
    searchMatchCount, searchRegexError, searchSelectionRequired,
    setInSelection, globalSearch, editorMatches,
    onSearchNext, onSearchPrev, onSearchReplace, onSearchReplaceAll, onUpdateAllTabs,
    closeSearch, openSearchWithFocus, toggleSearchPanel
  }
}
