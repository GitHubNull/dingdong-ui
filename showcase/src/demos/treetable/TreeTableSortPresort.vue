<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('初始排序', 'Initial sort') }}</span>
      <span class="text-sm text-blue-700">
        {{ t('大小降序（预设 sort-field="size" / sort-order="-1"）', 'Size descending (preset sort-field="size" / sort-order="-1")') }}
      </span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:sort-field="sortField"
      v-model:sort-order="sortOrder"
      :value="nodes"
      removable-sort
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" sortable :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" sortable :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" sortable :style="{ minWidth: '10rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
      <GColumn field="owner" :header="t('负责人', 'Owner')" sortable :style="{ minWidth: '9rem' }" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Presort：挂载即按 sort-field / sort-order 排序，列头保持可交互；配合 removable-sort 第三次点击取消该列排序。', 'Official Presort: sorted on mount through sort-field / sort-order while headers stay interactive; with removable-sort the third click clears the column sort.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { SortOrder, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { createTreeTableNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type BadgeVariant = 'warning' | 'info' | 'success' | 'secondary'
function typeVariant(type: string): BadgeVariant {
  if (type === '文件夹') return 'warning'
  if (type === '文档' || type === '表格') return 'info'
  if (type === '设计稿' || type === '图片' || type === '代码') return 'success'
  return 'secondary'
}

const nodes = ref<TreeNode[]>(createTreeTableNodes())
const expandedKeys = ref<Record<string, boolean>>({ n1: true })
const sortField = ref<string | null>('size')
const sortOrder = ref<SortOrder | null>(-1)
</script>
