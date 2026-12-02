<template>
  <div class="space-y-2">
    <div class="space-y-2 rounded-lg border border-gray-200 p-3">
      <p class="text-xs font-medium text-gray-600">
        {{ t('组合一：上 / 下一页 + 页码 + 每页条数下拉', 'Combination 1: prev / next + page links + rows per page') }}
      </p>
      <GPaginator
        v-model:first="first1"
        v-model:rows="rows1"
        :total-records="120"
        :rows-per-page-options="[10, 20, 30]"
        template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
      />
      <p class="text-xs text-gray-500 tabular-nums">first = {{ first1 }} · rows = {{ rows1 }}</p>
    </div>
    <div class="space-y-2 rounded-lg border border-gray-200 p-3">
      <p class="text-xs font-medium text-gray-600">
        {{ t('组合二：外部下拉控制每页条数 + 页码报告', 'Combination 2: external rows select + current page report') }}
      </p>
      <div class="flex flex-wrap items-center justify-end gap-2">
        <span class="text-xs text-gray-600">{{ t('每页条数：', 'Items per page:') }}</span>
        <GSelect
          :model-value="rows2"
          :options="rowsOptions"
          size="small"
          :aria-label="t('每页条数', 'Items per page')"
          @update:model-value="setRows2"
        />
        <GPaginator
          v-model:first="first2"
          v-model:rows="rows2"
          :total-records="120"
          template="PrevPageLink CurrentPageReport NextPageLink"
          :current-page-report-template="reportTemplate"
        />
      </div>
      <p class="text-xs text-gray-500 tabular-nums">first = {{ first2 }} · rows = {{ rows2 }}</p>
    </div>
    <div class="space-y-2 rounded-lg border border-gray-200 p-3">
      <p class="text-xs font-medium text-gray-600">
        {{ t('组合三：滑块调整每页条数 + 页码与报告', 'Combination 3: range rows per page + page links and report') }}
      </p>
      <div class="flex flex-wrap items-center gap-3">
        <span class="text-xs text-gray-600">{{ t('每页条数：', 'Items per page:') }}</span>
        <input
          v-model.number="rows3"
          type="range"
          min="10"
          max="120"
          step="10"
          class="w-40 cursor-pointer accent-blue-600"
          :aria-label="t('每页条数', 'Items per page')"
          @input="first3 = 0"
        />
        <span class="text-xs tabular-nums text-gray-600">{{ rows3 }}</span>
      </div>
      <GPaginator
        v-model:first="first3"
        v-model:rows="rows3"
        :total-records="120"
        template="PrevPageLink PageLinks NextPageLink CurrentPageReport"
        :current-page-report-template="reportTemplate"
      />
      <p class="text-xs text-gray-500 tabular-nums">first = {{ first3 }} · rows = {{ rows3 }}</p>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Template：用 template 字符串按 token 组合分页片段；官方 Slider 以原生滑块等效替换，改变每页条数后回到第一页。', 'Official Template: compose paginator fragments with template tokens; the official Slider is replaced by a native range input and changing rows returns to page one.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GSelect } from '../../../../src/components/ui/basic/index.ts'
import { GPaginator } from '../../../../src/components/ui/navigation/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const first1 = ref(0)
const rows1 = ref(10)
const first2 = ref(0)
const rows2 = ref(10)
const first3 = ref(0)
const rows3 = ref(10)

const rowsOptions = [
  { label: '5', value: 5 },
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '120', value: 120 }
]

const reportTemplate = computed(() =>
  t('{first} - {last}，共 {totalRecords} 条', '{first} - {last} of {totalRecords}')
)

function setRows2(value: string | number): void {
  rows2.value = Number(value)
  first2.value = 0
}
</script>
