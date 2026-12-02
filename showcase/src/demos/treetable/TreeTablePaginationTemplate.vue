<template>
  <div class="space-y-2">
    <GTreeTable
      :value="nodes"
      paginator
      :rows="5"
      :rows-per-page-options="[5, 10, 25, 50]"
      paginator-template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
      :current-page-report-template="reportTemplate"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '10rem' }" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Template（分页）：paginator-template 组合每页条数下拉、首页 / 上页 / 页码报告 / 下页 / 末页，currentPageReport 支持 {first} / {last} / {totalRecords} 占位。', 'Official Template (pagination): paginator-template combines the rows dropdown, first / prev links, current page report, next / last links; currentPageReport supports {first} / {last} / {totalRecords} placeholders.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
import { createTreeTableNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createTreeTableNodes(50))
const reportTemplate = computed(() =>
  t('第 {first} - {last} 条，共 {totalRecords} 条', '{first} to {last} of {totalRecords}')
)
</script>
