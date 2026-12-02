<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
      <label class="flex items-center gap-2">
        <input v-model="showSizeChanger" type="checkbox" class="h-4 w-4" />
        {{ t('每页条数', 'Page size') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="showQuickJumper" type="checkbox" class="h-4 w-4" />
        {{ t('快速跳转', 'Quick jump') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="showTotal" type="checkbox" class="h-4 w-4" />
        {{ t('总数统计', 'Total') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="showPrevNext" type="checkbox" class="h-4 w-4" />
        {{ t('上一页/下一页文案', 'Prev/next text') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="simple" type="checkbox" class="h-4 w-4" />
        {{ t('简单模式', 'Simple') }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="disabled" type="checkbox" class="h-4 w-4" />
        {{ t('禁用', 'Disabled') }}
      </label>
    </div>

    <div class="flex flex-wrap items-center gap-2 text-sm text-gray-600">
      <span class="text-xs text-gray-500">{{ t('尺寸', 'Size') }}</span>
      <button
        v-for="option in sizeOptions"
        :key="option.value"
        type="button"
        :class="size === option.value ? btnActiveClass : btnClass"
        @click="size = option.value"
      >
        {{ t(option.zh, option.en) }}
      </button>
    </div>

    <ul class="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
      <li v-for="row in pageRows" :key="row.id" class="flex items-center justify-between px-3 py-2 text-sm">
        <span class="text-gray-700">{{ row.label }}</span>
        <span class="text-xs text-gray-400">#{{ row.id }}</span>
      </li>
      <li v-if="pageRows.length === 0" class="px-3 py-2 text-sm text-gray-500">
        {{ t('当前页暂无数据', 'No rows on this page') }}
      </li>
    </ul>

    <p class="text-xs text-gray-500">
      {{ t('本页条数', 'Rows on this page') }}：{{ pageRows.length }} · {{ t('最后事件', 'Last event') }}：{{ lastEvent || '—' }}
    </p>

    <GPagination
      v-model:current="current"
      v-model:page-size="pageSize"
      :total="TOTAL"
      :page-buffer-size="1"
      :show-size-changer="showSizeChanger"
      :show-quick-jumper="showQuickJumper"
      :show-total="showTotal"
      :show-prev-next="showPrevNext"
      :simple="simple"
      :disabled="disabled"
      :size="size"
      @change="handleChange"
    >
      <template #total="{ total, range }">
        {{ range[0] }}–{{ range[1] }} / {{ total }} {{ t('条', 'records') }}
      </template>
    </GPagination>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GPagination } from '../../../../src/components/ui/navigation/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const TOTAL = 187

const current = ref(1)
const pageSize = ref(10)
const showSizeChanger = ref(true)
const showQuickJumper = ref(true)
const showTotal = ref(true)
const showPrevNext = ref(false)
const simple = ref(false)
const disabled = ref(false)
const size = ref<'small' | 'medium' | 'large'>('medium')

const sizeOptions = [
  { value: 'small', zh: '小', en: 'Small' },
  { value: 'medium', zh: '中', en: 'Medium' },
  { value: 'large', zh: '大', en: 'Large' }
] as const

const pageRows = computed(() => {
  const start = (current.value - 1) * pageSize.value
  const end = Math.min(start + pageSize.value, TOTAL)
  const rows: Array<{ id: number; label: string }> = []
  for (let i = start; i < end; i++) {
    rows.push({ id: i + 1, label: `${t('记录', 'Record')} ${i + 1}` })
  }
  return rows
})

const lastPage = ref<number | null>(null)
const lastPageSize = ref<number | null>(null)
const lastEvent = computed(() =>
  lastPage.value === null
    ? ''
    : `${t('第', 'Page')} ${lastPage.value} · ${lastPageSize.value} ${t('条/页', 'rows/page')}`
)

function handleChange(page: number, sizeValue: number): void {
  lastPage.value = page
  lastPageSize.value = sizeValue
}
</script>
