<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('当前选中', 'Selected node') }}</span>
      <span class="text-sm text-blue-700">{{ selectedLabel || t('无（点击任意行选择）', 'None (click a row to select)') }}</span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:selection-keys="selectionKeys"
      :value="nodes"
      selection-mode="single"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '10rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Single：selectionMode="single" 行单选并高亮，再次点击已选行取消选择（当前实现单选的取消不需要 Meta 键）。', 'Official Single: selectionMode="single" selects one row with highlight; clicking the selected row again clears it (this implementation needs no Meta key to unselect in single mode).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode, TreeTableSelectionKeys } from '../../../../src/components/ui/types/index.ts'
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
const selectionKeys = ref<TreeTableSelectionKeys>({})

const selectedLabel = computed(() => {
  const key = Object.keys(selectionKeys.value).find(item => selectionKeys.value[item]?.checked)
  return key ? findName(nodes.value, key) : ''
})

function findName(list: TreeNode[], key: string): string {
  for (const node of list) {
    if (String(node.key) === key) return String(node.name ?? node.label ?? '')
    const hit = node.children ? findName(node.children, key) : ''
    if (hit) return hit
  }
  return ''
}
</script>
