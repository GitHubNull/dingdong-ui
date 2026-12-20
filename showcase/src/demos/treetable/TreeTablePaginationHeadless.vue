<template>
  <div class="space-y-2">
    <GTreeTable :value="nodes" paginator :rows="5" row-hover :table-style="{ minWidth: '50rem' }">
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '10rem' }" />

      <template #paginatorcontainer="{ first, last, page, pageCount, prevPageCallback, nextPageCallback, totalRecords }">
        <div class="flex w-full items-center justify-between gap-3 rounded-full border border-slate-200 px-2 py-1">
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            :disabled="page === 0"
            :aria-label="t('上一页', 'Previous page')"
            @click="prevPageCallback"
          >
            <DdChevronLeft size="16" />
            {{ t('上一页', 'Prev') }}
          </button>
          <div class="text-sm font-medium text-slate-700">
            <span>{{ t('第', 'Page') }} {{ page + 1 }} / {{ pageCount }} {{ t('页', '') }}</span>
            <span class="ml-3 text-xs text-slate-500">
              {{ t('共', 'Total') }} {{ totalRecords }} {{ t('个根节点', 'root nodes') }}
              <span class="hidden sm:inline">（{{ t('当前展示', 'showing') }} {{ first }} - {{ last }} {{ t('个可见节点的首尾索引', 'visible row index') }}）</span>
            </span>
          </div>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            :disabled="page === pageCount - 1"
            :aria-label="t('下一页', 'Next page')"
            @click="nextPageCallback"
          >
            {{ t('下一页', 'Next') }}
            <DdChevronRight size="16" />
          </button>
        </div>
      </template>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Headless：用 #paginatorcontainer 插槽自绘分页器，scope 提供 first / last / page / pageCount / prevPageCallback / nextPageCallback / totalRecords；未提供 rowsPerPageOptions 时仍应在此自绘。分页只切根节点，totalRecords 等计数均指根节点。', 'Official Headless: draw the paginator through the #paginatorcontainer slot; the scope provides first / last / page / pageCount / prevPageCallback / nextPageCallback / totalRecords. Paging slices root nodes only, so totalRecords counts roots.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdChevronLeft, DdChevronRight } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
import { createTreeTableNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createTreeTableNodes(50))
</script>
