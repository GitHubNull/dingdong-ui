<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('当前排序', 'Current sort') }}</span>
      <div class="flex items-center gap-2">
        <span class="text-sm text-blue-700">{{ sortLabel }}</span>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!sortField"
          @click="clearSort"
        >
          {{ t('清除排序', 'Clear sort') }}
        </button>
      </div>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:sort-field="sortField"
      v-model:sort-order="sortOrder"
      :value="nodes"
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
      {{ t('对齐官方 Single Column：sortable 列点击切换升序 / 降序；排序逐层生效，每个展开层的兄弟节点都会重排。', 'Official Single Column: clicking a sortable header toggles ascending / descending; sorting applies per level, so siblings at every expanded level reorder.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { SortOrder, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createTreeTableNodes } from '../shared/data'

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
const sortField = ref<string | null>(null)
const sortOrder = ref<SortOrder | null>(null)

const fieldLabels: Record<string, [string, string]> = {
  name: ['名称', 'Name'],
  size: ['大小', 'Size'],
  type: ['类型', 'Type'],
  owner: ['负责人', 'Owner']
}

const sortLabel = computed(() => {
  if (!sortField.value) return t('未排序', 'Unsorted')
  const label = fieldLabels[String(sortField.value)]
  const field = label ? t(label[0], label[1]) : String(sortField.value)
  return `${field} · ${sortOrder.value === -1 ? t('降序', 'descending') : t('升序', 'ascending')}`
})

function clearSort(): void {
  sortField.value = null
  sortOrder.value = null
}
</script>
