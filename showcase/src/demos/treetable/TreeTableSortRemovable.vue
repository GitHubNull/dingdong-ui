<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('点击节奏', 'Click cycle') }}</span>
      <span class="text-xs text-gray-600">
        {{ t('同一列点击：升序 → 降序 → 取消排序；当前排序层数', 'Same column: ascending → descending → removed; sort levels') }}：{{ multiSortMeta.length }}
      </span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:multi-sort-meta="multiSortMeta"
      :value="nodes"
      sort-mode="multiple"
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
      {{ t('对齐官方 Removable Sort：sort-mode="multiple" + removable-sort，第三次点击已排序列将其从排序状态中移除，徽标优先级自动顺延。', 'Official Removable Sort: sort-mode="multiple" + removable-sort; the third click removes the column from the sort state and priority badges renumber automatically.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode, TreeTableSortMeta } from '../../../../src/components/ui/types/index.ts'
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
const multiSortMeta = ref<TreeTableSortMeta[]>([])
</script>
