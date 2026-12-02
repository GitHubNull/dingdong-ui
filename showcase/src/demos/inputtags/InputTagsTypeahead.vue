<template>
  <div class="space-y-2">
    <GInputTags
      v-model="values"
      class="max-w-xl"
      typeahead
      allow-duplicate
      :suggestions="filteredGroups"
      option-label="label"
      option-group-label="label"
      option-group-children="items"
      :delay="200"
      :placeholder="t('搜索技术栈…', 'Search technologies...')"
      :aria-label="t('分组建议标签输入', 'Grouped suggestion tag input')"
      @complete="search"
    />
    <p class="text-xs text-gray-500">
      {{ t('最近查询', 'Last query') }}：{{ lastQuery || t('无', 'none') }} ·
      {{ t('建议数', 'Suggestions') }}：{{ suggestionCount }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Typeahead 节：输入时弹出分组建议（optionGroupLabel / optionGroupChildren），complete 事件里按查询词过滤 suggestions；allow-duplicate 允许重复标签。', 'Official Typeahead: typing opens grouped suggestions (optionGroupLabel / optionGroupChildren); complete filters the suggestions array by query, and allow-duplicate permits repeats.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GInputTags } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface TechGroup {
  label: string
  items: { label: string }[]
}

const sourceGroups: TechGroup[] = [
  {
    label: 'Frontend',
    items: [
      { label: 'React' },
      { label: 'Vue' },
      { label: 'Angular' },
      { label: 'Svelte' },
      { label: 'Next.js' },
      { label: 'Nuxt' }
    ]
  },
  {
    label: 'Backend',
    items: [
      { label: 'Node.js' },
      { label: 'Python' },
      { label: 'Java' },
      { label: 'Go' },
      { label: 'Rust' },
      { label: 'Ruby' }
    ]
  }
]

const values = ref<string[]>([])
const lastQuery = ref('')
const filteredGroups = ref<TechGroup[]>(cloneGroups())
const suggestionCount = computed(() =>
  filteredGroups.value.reduce((total, group) => total + group.items.length, 0)
)

function cloneGroups(): TechGroup[] {
  return sourceGroups.map(group => ({
    label: group.label,
    items: group.items.map(item => ({ ...item }))
  }))
}

function search(event: { query: string }): void {
  lastQuery.value = event.query
  const query = event.query.trim().toLowerCase()
  filteredGroups.value = query
    ? sourceGroups
        .map(group => ({
          label: group.label,
          items: group.items.filter(item => item.label.toLowerCase().includes(query))
        }))
        .filter(group => group.items.length > 0)
    : cloneGroups()
}
</script>
