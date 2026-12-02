<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('显示列', 'Visible columns') }}</span>
      <div class="flex flex-wrap items-center gap-3">
        <label v-for="col in optionalColumns" :key="col.field" class="inline-flex items-center gap-1.5 text-sm text-gray-700">
          <input v-model="visible[col.field]" type="checkbox" class="h-4 w-4 accent-blue-600" />
          {{ t(col.zh, col.en) }}
        </label>
        <button type="button" :class="btnClass" @click="resetColumns">{{ t('重置', 'Reset') }}</button>
      </div>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      :value="nodes"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :hidden="!visible.size" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :hidden="!visible.type" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
      <GColumn field="owner" :header="t('负责人', 'Owner')" :hidden="!visible.owner" :style="{ minWidth: '9rem' }" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Column Toggle：勾选面板通过 GColumn 的 hidden 属性实时显隐列；名称列固定保留（展开器与层级缩进所在列），表头筛选行随列一起隐藏。', 'Official Column Toggle: the checkbox panel toggles columns through GColumn hidden; the Name column stays (it hosts the expander and indentation) and header filter cells hide with their columns.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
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

interface OptionalColumn {
  field: 'size' | 'type' | 'owner'
  zh: string
  en: string
}

const optionalColumns: OptionalColumn[] = [
  { field: 'size', zh: '大小', en: 'Size' },
  { field: 'type', zh: '类型', en: 'Type' },
  { field: 'owner', zh: '负责人', en: 'Owner' }
]
const defaultVisible = { size: true, type: true, owner: false }
const visible = reactive({ ...defaultVisible })
const nodes = ref<TreeNode[]>(createTreeTableNodes())
const expandedKeys = ref<Record<string, boolean>>({ n1: true })

function resetColumns(): void {
  Object.assign(visible, defaultVisible)
}
</script>
