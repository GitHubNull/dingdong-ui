<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('运行时列配置', 'Runtime columns') }}</span>
      <div class="flex flex-wrap items-center gap-3">
        <label v-for="col in optionalColumns" :key="col.field" class="inline-flex items-center gap-1.5 text-sm text-gray-700">
          <input v-model="active" type="checkbox" :value="col.field" class="h-4 w-4 accent-blue-600" />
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
      <GColumn
        v-for="col in visibleColumns"
        :key="col.field"
        :field="col.field"
        :header="t(col.zh, col.en)"
        :style="{ minWidth: col.width }"
      >
        <template #body="{ node }">
          <GBadge v-if="col.field === 'type'" :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
          <span v-else>{{ cellText(node, col.field) }}</span>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Dynamic Columns：列由 columns 数组经 v-for 动态注册 / 注销，勾选即增删列；名称列固定第一（承载展开器与缩进），重新添加的列会追加到末尾。', 'Official Dynamic Columns: columns are registered / unregistered from a columns array through v-for; toggling adds or removes them. Name stays first (expander + indentation) and re-added columns append at the end.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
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

interface ColumnConfig {
  field: 'name' | 'size' | 'type' | 'owner'
  zh: string
  en: string
  width: string
  locked?: boolean
}

const allColumns: ColumnConfig[] = [
  { field: 'name', zh: '名称', en: 'Name', width: '17rem', locked: true },
  { field: 'size', zh: '大小', en: 'Size', width: '9rem' },
  { field: 'type', zh: '类型', en: 'Type', width: '9rem' },
  { field: 'owner', zh: '负责人', en: 'Owner', width: '9rem' }
]
const optionalColumns = allColumns.filter(col => !col.locked)
const defaultActive = ['name', 'size', 'type']
const active = ref<string[]>([...defaultActive])
const nodes = ref<TreeNode[]>(createTreeTableNodes())
const expandedKeys = ref<Record<string, boolean>>({ n1: true })

const visibleColumns = computed(() => allColumns.filter(col => col.locked || active.value.includes(col.field)))

function resetColumns(): void {
  active.value = [...defaultActive]
}

function cellText(node: TreeNode, field: string): string {
  const value = node[field]
  return value === undefined || value === null ? '' : String(value)
}
</script>
