import { computed, nextTick, ref, watch, type Ref } from 'vue'
import type { CodeEditorTab } from '../../types/form'
import { findGlobalTabMatches, replaceAllGlobalMatches, replaceSingleGlobalMatch, type GlobalTabMatch } from './globalTabSearch'
import type { SearchQueryOptions } from './search'

export interface CodeEditorGlobalSearchContext {
  tabs: Ref<CodeEditorTab[]>
  enabled: () => boolean
  activeTabId: Ref<string>
  query: Ref<string>
  caseSensitive: Ref<boolean>
  wholeWord: Ref<boolean>
  regex: Ref<boolean>
  replaceActiveDocument?: (nextContent: string, caret: number) => void
  switchTab: (id: string) => boolean | void
  revealInActiveTab: (start: number, end: number) => void
  expandSourceRange: (start: number, end: number) => void
  applyTabsAndEditor: (nextTabs: CodeEditorTab[], activeContent: string | undefined, caret: number) => void
}

export function useCodeEditorGlobalSearch(ctx: CodeEditorGlobalSearchContext) {
  const allTabs = ref(false)
  const currentIndex = ref(0)
  const isActive = computed(() => allTabs.value && ctx.enabled())

  const queryOptions = computed<SearchQueryOptions>(() => ({
    query: ctx.query.value,
    caseSensitive: ctx.caseSensitive.value,
    wholeWord: ctx.wholeWord.value,
    regex: ctx.regex.value
  }))

  const result = computed(() => (isActive.value ? findGlobalTabMatches(ctx.tabs.value, queryOptions.value) : { matches: [], error: '' }))
  const matches = computed(() => result.value.matches)
  const matchCount = computed(() => matches.value.length)
  const activeMatch = computed<GlobalTabMatch | null>(() => matches.value[currentIndex.value] || null)

  const activeTabMatches = computed<SearchRange[]>(() => {
    if (!isActive.value) return []
    return matches.value.filter(m => m.tabId === ctx.activeTabId.value).map(m => ({ start: m.start, end: m.end }))
  })

  const activeTabCurrentIndex = computed(() => {
    const m = activeMatch.value
    if (!m || m.tabId !== ctx.activeTabId.value) return -1
    return activeTabMatches.value.findIndex(r => r.start === m.start && r.end === m.end)
  })

  watch([ctx.query, ctx.caseSensitive, ctx.wholeWord, ctx.regex], () => {
    currentIndex.value = 0
    revealCurrent()
  })

  watch(matchCount, count => {
    if (currentIndex.value >= count) currentIndex.value = Math.max(0, count - 1)
  })

  function revealCurrent(): void {
    const target = activeMatch.value
    if (!target) return
    if (target.tabId !== ctx.activeTabId.value) {
      ctx.switchTab(target.tabId)
      void nextTick(() => {
        ctx.expandSourceRange(target.start, target.end)
        ctx.revealInActiveTab(target.start, target.end)
      })
      return
    }
    ctx.expandSourceRange(target.start, target.end)
    ctx.revealInActiveTab(target.start, target.end)
  }

  function selectMatch(index: number): void {
    if (!matchCount.value) return
    currentIndex.value = Math.max(0, Math.min(matchCount.value - 1, index))
    revealCurrent()
  }

  function navigate(delta: number): void {
    if (!matchCount.value) return
    currentIndex.value = (currentIndex.value + delta + matchCount.value) % matchCount.value
    revealCurrent()
  }

  function replaceCurrent(replacement: string): void {
    const target = activeMatch.value
    if (!target) return
    const nextTabs = replaceSingleGlobalMatch(ctx.tabs.value, target, replacement, queryOptions.value)
    const activeNext = nextTabs.find(t => t.id === ctx.activeTabId.value)
    ctx.applyTabsAndEditor(nextTabs, activeNext?.content, target.start + replacement.length)
    void nextTick(() => {
      if (!matchCount.value) { currentIndex.value = 0; return }
      if (currentIndex.value >= matchCount.value) currentIndex.value = matchCount.value - 1
      revealCurrent()
    })
  }

  function replaceAll(replacement: string): void {
    const { tabs: nextTabs } = replaceAllGlobalMatches(ctx.tabs.value, queryOptions.value, replacement)
    const activeNext = nextTabs.find(t => t.id === ctx.activeTabId.value)
    ctx.applyTabsAndEditor(nextTabs, activeNext?.content, 0)
    currentIndex.value = 0
  }

  return {
    allTabs,
    isActive,
    currentIndex,
    matches,
    matchCount,
    activeTabMatches,
    activeTabCurrentIndex,
    selectMatch,
    navigate,
    replaceCurrent,
    replaceAll
  }
}

interface SearchRange { start: number; end: number }
