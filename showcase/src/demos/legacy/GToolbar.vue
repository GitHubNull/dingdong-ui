<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-gray-500">variant</span>
        <button
          v-for="option in variantOptions"
          :key="option.value"
          type="button"
          class="rounded-md border px-2.5 py-1 transition-colors"
          :class="
            variant === option.value
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
          "
          @click="variant = option.value"
        >
          {{ option.label }}
        </button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-gray-500">background</span>
        <button
          v-for="option in backgroundOptions"
          :key="option.value"
          type="button"
          class="rounded-md border px-2.5 py-1 transition-colors"
          :class="
            background === option.value
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
          "
          @click="background = option.value"
        >
          {{ option.label }}
        </button>
      </div>
      <label class="inline-flex items-center gap-2 text-sm text-gray-700">
        <input v-model="shadow" type="checkbox" class="h-4 w-4 rounded border-gray-300" />
        shadow
      </label>
    </div>

    <div class="overflow-hidden rounded-lg border border-gray-200">
      <GToolbar :variant="variant" :background="background" :shadow="shadow" :gap="12">
        <template #left>
          <GButton variant="toolbar" size="sm" icon="fas fa-plus" @click="addItem">
            {{ t('新建', 'New') }}
          </GButton>
          <span class="toolbar-separator" aria-hidden="true"></span>
          <GButton variant="toolbar" size="sm" icon="fas fa-download" @click="importItems">
            {{ t('导入', 'Import') }}
          </GButton>
        </template>
        <template #center>
          <input
            v-model="keyword"
            type="search"
            class="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            :placeholder="t('筛选条目…', 'Filter items…')"
            :aria-label="t('筛选条目', 'Filter items')"
          />
        </template>
        <template #right>
          <span class="rounded-full border border-gray-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-gray-700">
            {{ filteredItems.length }} / {{ items.length }}
          </span>
          <GButton variant="toolbar" size="sm" icon="fas fa-sync-alt" @click="reset">
            {{ t('重置', 'Reset') }}
          </GButton>
        </template>
      </GToolbar>
    </div>

    <ul class="flex flex-wrap gap-2">
      <li
        v-for="item in filteredItems"
        :key="item.id"
        class="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-sm text-gray-700"
      >
        {{ label(item) }}
      </li>
      <li v-if="!filteredItems.length" class="text-sm text-gray-400">
        {{ t('没有匹配的条目', 'No matching items') }}
      </li>
    </ul>

    <p class="text-sm text-gray-500">
      {{ t('最近操作', 'Last action') }}：{{ lastActionText }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'
import { GToolbar } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type ToolbarVariant = 'default' | 'compact' | 'dense' | 'spacious'
type ToolbarBackground = 'light' | 'dark' | 'transparent' | 'primary'

interface ToolbarItem {
  id: number
  zh: string
  en: string
}

const variant = ref<ToolbarVariant>('default')
const background = ref<ToolbarBackground>('light')
const shadow = ref(false)
const keyword = ref('')

type ToolbarAction = { type: 'add'; id: number } | { type: 'import' } | { type: 'reset' }
const lastAction = ref<ToolbarAction | null>(null)

const lastActionText = computed(() => {
  const action = lastAction.value
  if (!action) return t('暂无', 'None')
  if (action.type === 'add') return t(`新建「新条目 ${action.id}」`, `Created item ${action.id}`)
  if (action.type === 'import') return t('导入 2 个条目', 'Imported 2 items')
  return t('已重置列表与筛选', 'List and filter reset')
})

const initialItems: ToolbarItem[] = [
  { id: 1, zh: '构建流水线', en: 'Build pipeline' },
  { id: 2, zh: '静态资源', en: 'Static assets' },
  { id: 3, zh: '发布凭证', en: 'Release credentials' }
]

const items = ref<ToolbarItem[]>(initialItems.map((item) => ({ ...item })))
let nextId = 4

function label(item: ToolbarItem): string {
  return locale.value === 'zh-CN' ? item.zh : item.en
}

const filteredItems = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  if (!query) return items.value
  return items.value.filter((item) => label(item).toLowerCase().includes(query))
})

const variantOptions = computed<Array<{ value: ToolbarVariant; label: string }>>(() => [
  { value: 'default', label: t('默认', 'Default') },
  { value: 'compact', label: t('紧凑', 'Compact') },
  { value: 'dense', label: t('密集', 'Dense') },
  { value: 'spacious', label: t('宽松', 'Spacious') }
])

const backgroundOptions = computed<Array<{ value: ToolbarBackground; label: string }>>(() => [
  { value: 'light', label: t('浅色', 'Light') },
  { value: 'dark', label: t('深色', 'Dark') },
  { value: 'transparent', label: t('透明', 'Transparent') },
  { value: 'primary', label: t('主色', 'Primary') }
])

function addItem(): void {
  const n = nextId++
  items.value.push({ id: n, zh: `新条目 ${n}`, en: `New item ${n}` })
  lastAction.value = { type: 'add', id: n }
}

function importItems(): void {
  const n = nextId
  nextId += 2
  items.value.push(
    { id: n, zh: `导入条目 ${n}`, en: `Imported item ${n}` },
    { id: n + 1, zh: `导入条目 ${n + 1}`, en: `Imported item ${n + 1}` }
  )
  lastAction.value = { type: 'import' }
}

function reset(): void {
  items.value = initialItems.map((item) => ({ ...item }))
  keyword.value = ''
  nextId = 4
  lastAction.value = { type: 'reset' }
}
</script>
