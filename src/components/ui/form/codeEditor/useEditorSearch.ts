import { computed, nextTick, ref, watch, type Ref } from 'vue'
import { findMatches, replacementForMatch, type SearchMatch, type SearchQueryOptions } from './search'

export interface EditorSearchContext {
  value: Ref<string>
  getSelection: () => { start: number; end: number }
  selectRange: (start: number, end: number, scroll?: boolean) => void
  applyEdit: (nextValue: string, start: number, end: number) => void
}

export function useEditorSearch(ctx: EditorSearchContext) {
  const open = ref(false)
  const collapsed = ref(false)
  const pinned = ref(false)
  const query = ref('')
  const replacement = ref('')
  const caseSensitive = ref(false)
  const wholeWord = ref(false)
  const regex = ref(false)
  const inSelection = ref(false)
  const scope = ref<{ start: number; end: number } | null>(null)
  const currentIndex = ref(0)

  const activeOptions = computed<SearchQueryOptions>(() => ({
    query: query.value,
    caseSensitive: caseSensitive.value,
    wholeWord: wholeWord.value,
    regex: regex.value,
    scopeStart: inSelection.value ? scope.value?.start ?? 0 : undefined,
    scopeEnd: inSelection.value ? scope.value?.end ?? 0 : undefined
  }))

  const result = computed(() => findMatches(ctx.value.value, activeOptions.value))
  const matches = computed<SearchMatch[]>(() => result.value.matches)
  const regexError = computed(() => result.value.error)
  const selectionRequired = computed(() => inSelection.value && !scope.value)
  const currentMatch = computed<SearchMatch | null>(() => matches.value[currentIndex.value] || null)
  const matchCount = computed(() => matches.value.length)

  function revealMatch(index: number): void {
    const match = matches.value[index]
    if (!match) return
    ctx.selectRange(match.start, match.end, true)
  }

  function resetToFirst(): void {
    if (inSelection.value && !scope.value) {
      const sel = ctx.getSelection()
      if (sel.end > sel.start) scope.value = { start: sel.start, end: sel.end }
    }
    currentIndex.value = 0
    if (matches.value.length) revealMatch(0)
  }

  watch([query, caseSensitive, wholeWord, regex], resetToFirst)
  watch(matches, list => {
    if (!list.length) {
      currentIndex.value = 0
    } else if (currentIndex.value >= list.length) {
      currentIndex.value = list.length - 1
    }
  })

  function openPanel(): void {
    open.value = true
    collapsed.value = false
  }

  function closePanel(): void {
    open.value = false
  }

  function togglePanel(): void {
    if (open.value) closePanel()
    else openPanel()
  }

  function toggleCollapsed(): void {
    collapsed.value = !collapsed.value
  }

  function togglePinned(): void {
    pinned.value = !pinned.value
  }

  function setInSelection(value: boolean): void {
    if (value) {
      const sel = ctx.getSelection()
      scope.value = sel.end > sel.start ? { start: sel.start, end: sel.end } : null
    } else {
      scope.value = null
    }
    inSelection.value = value
    currentIndex.value = 0
    if (matches.value.length) revealMatch(0)
  }

  function navigate(delta: number): void {
    const list = matches.value
    if (!list.length) return
    currentIndex.value = (currentIndex.value + delta + list.length) % list.length
    revealMatch(currentIndex.value)
  }

  function next(): void {
    navigate(1)
  }

  function prev(): void {
    navigate(-1)
  }

  function replaceCurrent(): void {
    const match = currentMatch.value
    if (!match) return
    const text = ctx.value.value
    const options = activeOptions.value
    const replaced = replacementForMatch(text, match, replacement.value, options)
    const nextValue = text.slice(0, match.start) + replaced + text.slice(match.end)
    const nextCaret = match.start + replaced.length
    if (scope.value) {
      const delta = replaced.length - (match.end - match.start)
      scope.value = { start: scope.value.start, end: Math.max(scope.value.start, scope.value.end + delta) }
    }
    ctx.applyEdit(nextValue, nextCaret, nextCaret)
    const list = matches.value
    if (!list.length) {
      currentIndex.value = 0
      return
    }
    let index = list.findIndex(item => item.start >= nextCaret)
    if (index === -1) index = 0
    currentIndex.value = index
    void nextTick(() => {
      const listNow = matches.value
      if (!listNow.length) return
      const targetIndex = Math.min(index, listNow.length - 1)
      currentIndex.value = targetIndex
      revealMatch(targetIndex)
    })
  }

  function replaceAll(): void {
    const list = matches.value.slice()
    if (!list.length) return
    const text = ctx.value.value
    const options = activeOptions.value
    const replacements = list.map(match => replacementForMatch(text, match, replacement.value, options))
    let output = ''
    let cursor = 0
    let totalDelta = 0
    for (let i = 0; i < list.length; i++) {
      const match = list[i]
      output += text.slice(cursor, match.start) + replacements[i]
      cursor = match.end
      totalDelta += replacements[i].length - (match.end - match.start)
    }
    output += text.slice(cursor)
    if (scope.value) {
      scope.value = { start: scope.value.start, end: Math.max(scope.value.start, scope.value.end + totalDelta) }
    }
    const mapPosition = (position: number): number => {
      let shift = 0
      for (let i = 0; i < list.length; i++) {
        const match = list[i]
        const replacedLength = replacements[i].length
        const delta = replacedLength - (match.end - match.start)
        if (position >= match.end) shift += delta
        else if (position > match.start) return match.start + shift + replacedLength
        else break
      }
      return position + shift
    }
    const selection = ctx.getSelection()
    const start = Math.max(0, Math.min(output.length, mapPosition(selection.start)))
    const end = Math.max(0, Math.min(output.length, mapPosition(selection.end)))
    ctx.applyEdit(output, start, end)
    currentIndex.value = 0
  }

  return {
    open,
    collapsed,
    pinned,
    query,
    replacement,
    caseSensitive,
    wholeWord,
    regex,
    inSelection,
    scope,
    currentIndex,
    matches,
    matchCount,
    currentMatch,
    regexError,
    selectionRequired,
    openPanel,
    closePanel,
    togglePanel,
    toggleCollapsed,
    togglePinned,
    setInSelection,
    navigate,
    next,
    prev,
    replaceCurrent,
    replaceAll,
    revealMatch
  }
}
