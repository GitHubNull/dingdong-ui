<template>
  <div class="space-y-2">
    <div class="flex justify-center">
      <GPaginator
        v-model:first="first"
        v-model:rows="rows"
        :total-records="totalRecords"
        :rows-per-page-options="[10, 20, 30]"
        template="FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink RowsPerPageDropdown"
        :current-page-report-template="reportTemplate"
      />
    </div>
    <p class="text-xs text-gray-500 tabular-nums">
      first = {{ first }} · rows = {{ rows }} · {{ t('当前页', 'Current page') }} {{ currentPage }}/{{ pageCount }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('报告随 totalRecords / first / rows 实时重算：切换每页条数会回到第一页并刷新 {first}、{last}、{totalRecords}。', 'The report recomputes from totalRecords / first / rows: changing rows returns to page one and refreshes {first}, {last} and {totalRecords}.') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Current Page Report：template 声明 CurrentPageReport，currentPageReportTemplate 使用 {first} / {last} / {totalRecords} 占位符并附带每页条数下拉。', 'Official Current Page Report: declare CurrentPageReport in template and use {first} / {last} / {totalRecords} placeholders in currentPageReportTemplate, together with the rows-per-page dropdown.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GPaginator } from '../../../../src/components/ui/navigation/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const totalRecords = 120
const first = ref(0)
const rows = ref(10)

const pageCount = computed(() => Math.ceil(totalRecords / rows.value))
const currentPage = computed(() => Math.floor(first.value / rows.value) + 1)

const reportTemplate = computed(() =>
  t('显示第 {first} 至 {last} 条，共 {totalRecords} 条', 'Showing {first} to {last} of {totalRecords}')
)
</script>
