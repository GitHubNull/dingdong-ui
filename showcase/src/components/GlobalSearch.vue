<template>
  <div ref="rootEl" class="relative">
    <div class="relative">
      <DdSearch class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size="14" />
      <input
        v-model="query"
        type="search"
        enterkeyhint="search"
        class="w-full rounded-md border border-gray-200 bg-gray-50 py-1.5 pl-8 pr-7 text-[13px] text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-blue-300 focus:bg-white"
        :placeholder="t('搜索功能 / 特性…', 'Search features…')"
        :aria-label="t('全站搜索功能与特性', 'Search features across the showcase')"
        role="combobox"
        :aria-expanded="open"
        aria-controls="global-search-results"
        @input="open = true"
        @focus="open = true"
        @keydown.esc.prevent="closePanel"
        @keydown.enter.prevent="jumpTo(results[0])"
      />
      <button
        v-if="query"
        type="button"
        class="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
        :aria-label="t('清除搜索', 'Clear search')"
        @click="clear"
      >
        <DdClose size="13" />
      </button>
    </div>

    <div
      v-if="open && query.trim()"
      id="global-search-results"
      role="listbox"
      class="absolute inset-x-0 top-full z-50 mt-1 max-h-[70vh] overflow-y-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg"
    >
      <p class="px-3 py-1.5 text-[11px] text-gray-400">
        {{ t(`匹配 ${results.length} 项`, `${results.length} matches`) }}
      </p>
      <button
        v-for="(item, i) in results"
        :key="`${item.route}-${item.anchor}-${i}`"
        type="button"
        role="option"
        :aria-selected="i === 0"
        class="block w-full px-3 py-1.5 text-left hover:bg-gray-50"
        :class="i === activeIndex && 'bg-blue-50'"
        @mouseenter="activeIndex = i"
        @click="jumpTo(item)"
      >
        <span class="block text-[13px] text-gray-800">
          {{ item.componentName }}
          <span v-if="item.kind === 'section'" class="text-gray-400"> › {{ item.group || t('示例', 'Examples') }} · {{ item.title }}</span>
        </span>
        <span v-if="item.hint" class="mt-0.5 line-clamp-2 block text-[12px] leading-4 text-gray-500">{{ item.hint }}</span>
      </button>
      <p v-if="!results.length" class="px-3 py-3 text-[13px] text-gray-400">
        {{ t('无匹配结果', 'No matches') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { DdClose, DdSearch } from '../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../src/i18n'
import { showcaseEntries } from '../registry'
import type { ShowcaseEntry } from '../registry/types'
import { exampleAnchorId } from '../utils/slug'

const emit = defineEmits<{ navigated: [] }>()

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface SearchRow {
  route: string
  kind: 'component' | 'section'
  componentName: string
  group?: string
  title: string
  anchor: string
  /** 小写检索文本（组件名/标题/关键词/描述） */
  hay: string
  /** 标题/关键词小写检索文本（权重高） */
  hayTitle: string
  hint: string
}

function stripCode(text: string): string {
  return text.replace(/[\\`]/g, '')
}

function buildRows(entries: readonly ShowcaseEntry[]): SearchRow[] {
  const rows: SearchRow[] = []
  for (const entry of entries) {
    rows.push({
      route: entry.route,
      kind: 'component',
      componentName: entry.name,
      title: entry.name,
      anchor: '',
      hay: `${entry.name} ${entry.intro}`.toLowerCase(),
      hayTitle: entry.name.toLowerCase(),
      hint: entry.intro
    })
    for (const example of entry.examples) {
      const desc = stripCode(example.description ?? '')
      const keywords = (example.keywords ?? []).join(' ')
      rows.push({
        route: entry.route,
        kind: 'section',
        componentName: entry.name,
        group: example.group,
        title: example.title,
        anchor: exampleAnchorId(example.group, example.title),
        hay: `${example.title} ${keywords} ${desc}`.toLowerCase(),
        hayTitle: `${example.title} ${keywords}`.toLowerCase(),
        hint: desc.split('\n')[0].slice(0, 120)
      })
    }
  }
  return rows
}

const rows = buildRows(showcaseEntries)

const query = ref('')
const open = ref(false)
const activeIndex = ref(0)
const rootEl = ref<HTMLElement | null>(null)

const results = computed<SearchRow[]>(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  const scored: Array<{ row: SearchRow; score: number }> = []
  for (const row of rows) {
    let score = 0
    if (row.hayTitle.includes(q)) score += row.kind === 'component' ? 30 : 20
    if (row.hay.includes(q)) score += row.kind === 'component' ? 10 : 5
    if (row.hayTitle.split(/[\s·/›()（）]+/).some(w => w.startsWith(q))) score += 8
    if (score) scored.push({ row, score })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, 50).map(s => s.row)
})

watch(results, () => (activeIndex.value = 0))

function clear(): void {
  query.value = ''
  open.value = false
}

function closePanel(): void {
  open.value = false
}

function jumpTo(item: SearchRow | undefined): void {
  if (!item) return
  open.value = false
  const targetHash = `#/${item.route}`
  const samePage = location.hash === targetHash || location.hash.startsWith(`${targetHash}-`)
  if (!samePage) location.hash = targetHash
  emit('navigated')
  const scroll = () => {
    const el = item.anchor ? document.getElementById(item.anchor) : null
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else document.getElementById('examples')?.scrollIntoView()
  }
  setTimeout(scroll, samePage ? 50 : 400)
}

function onDocPointerDown(event: PointerEvent): void {
  if (!rootEl.value?.contains(event.target as Node)) open.value = false
}

onMounted(() => document.addEventListener('pointerdown', onDocPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocPointerDown))
</script>
