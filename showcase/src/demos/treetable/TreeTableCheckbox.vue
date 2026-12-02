<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-3 text-sm text-gray-700">
        <span>{{ t('完全选中', 'Checked') }}：<b class="text-blue-700">{{ checkedCount }}</b></span>
        <span>{{ t('半选父节点', 'Partial') }}：<b class="text-amber-600">{{ partialCount }}</b></span>
      </div>
      <button type="button" :class="btnClass" @click="selectionKeys = {}">{{ t('清空选择', 'Clear selection') }}</button>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:selection-keys="selectionKeys"
      :value="nodes"
      selection-mode="checkbox"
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
      {{ t('对齐官方 Checkbox：勾选父节点级联全部后代；只勾选部分子节点时父节点显示半选（初始已预置一个半选父节点与一个选中子节点）。', 'Official Checkbox: checking a parent cascades to all descendants; a parent whose children are partially checked shows the indeterminate state (a partial parent and one checked child are preloaded).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode, TreeTableSelectionKeys } from '../../../../src/components/ui/types/index.ts'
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
const selectionKeys = ref<TreeTableSelectionKeys>({
  n2: { checked: true, partialChecked: false },
  n1: { checked: false, partialChecked: true }
})

const checkedCount = computed(() => Object.values(selectionKeys.value).filter(state => state?.checked).length)
const partialCount = computed(() => Object.values(selectionKeys.value).filter(state => state?.partialChecked).length)
</script>
