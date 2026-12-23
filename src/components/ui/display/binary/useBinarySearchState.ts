import { computed, ref, watch, type Ref } from 'vue'
import { parseHexByteQuery, parseReplaceBytes, searchBinaryBytes } from './binarySearch'
import type {
  BinaryDocument,
  BinarySearchMatch,
  BinarySearchMode,
  BinarySearchProvider
} from './binaryTypes'

interface UseBinarySearchOptions {
  document: Ref<BinaryDocument>
  version: Ref<number>
  readonly: () => boolean
  searchProvider: () => BinarySearchProvider | null | undefined
  applyBatchOverwrite: (entries: Array<{ offset: number; bytes: Uint8Array }>) => boolean
  onSelectMatch: (match: BinarySearchMatch) => void
}

export function useBinarySearchState(options: UseBinarySearchOptions) {
  const open = ref(false)
  const showReplace = ref(false)
  const mode = ref<BinarySearchMode>('hex')
  const pattern = ref('')
  const caseSensitive = ref(false)
  const replaceText = ref('')
  const matches = ref<BinarySearchMatch[]>([])
  const currentIndex = ref(0)
  const searching = ref(false)

  let searchToken = 0

  const invalidHex = computed(() => (
    mode.value === 'hex'
    && pattern.value.trim().length > 0
    && parseHexByteQuery(pattern.value) === null
  ))

  const parsedReplaceBytes = computed(() => parseReplaceBytes(mode.value, replaceText.value))
  const canReplace = computed(() => !options.readonly() && parsedReplaceBytes.value !== null)

  async function runSearch(jumpToFirst = false) {
    const token = ++searchToken
    const raw = pattern.value
    if (!raw || invalidHex.value) {
      matches.value = []
      currentIndex.value = 0
      searching.value = false
      return
    }

    const provider = options.searchProvider()
    if (provider) {
      searching.value = true
      try {
        const result = await provider({
          mode: mode.value,
          pattern: raw,
          caseSensitive: caseSensitive.value
        })
        if (token !== searchToken) return
        matches.value = result
      } catch {
        if (token !== searchToken) return
        matches.value = []
      } finally {
        if (token === searchToken) searching.value = false
      }
    } else {
      matches.value = searchBinaryBytes(options.document.value.toUint8Array(), {
        mode: mode.value,
        pattern: raw,
        caseSensitive: caseSensitive.value
      })
    }

    if (matches.value.length === 0) {
      currentIndex.value = 0
      return
    }
    if (currentIndex.value >= matches.value.length) {
      currentIndex.value = 0
    }
    if (jumpToFirst) {
      options.onSelectMatch(matches.value[currentIndex.value])
    }
  }

  function findNext() {
    if (!matches.value.length) return
    currentIndex.value = (currentIndex.value + 1) % matches.value.length
    options.onSelectMatch(matches.value[currentIndex.value])
  }

  function findPrev() {
    if (!matches.value.length) return
    currentIndex.value = (currentIndex.value - 1 + matches.value.length) % matches.value.length
    options.onSelectMatch(matches.value[currentIndex.value])
  }

  function replaceCurrent(): boolean {
    if (!canReplace.value || !matches.value.length) return false
    const match = matches.value[currentIndex.value]
    const bytes = parsedReplaceBytes.value
    if (!match || !bytes) return false
    const ok = options.applyBatchOverwrite([{ offset: match.offset, bytes }])
    if (ok) void runSearch(false)
    return ok
  }

  function replaceAll(): boolean {
    if (!canReplace.value || !matches.value.length) return false
    const bytes = parsedReplaceBytes.value
    if (!bytes) return false
    const entries = matches.value.map((m) => ({ offset: m.offset, bytes }))
    const ok = options.applyBatchOverwrite(entries)
    if (ok) void runSearch(false)
    return ok
  }

  watch([pattern, mode, caseSensitive], () => {
    currentIndex.value = 0
    void runSearch(true)
  })

  watch(options.version, () => {
    if (open.value && pattern.value) void runSearch(false)
  })

  return {
    open,
    showReplace,
    mode,
    pattern,
    caseSensitive,
    replaceText,
    matches,
    currentIndex,
    searching,
    invalidHex,
    canReplace,
    runSearch,
    findNext,
    findPrev,
    replaceCurrent,
    replaceAll
  }
}
