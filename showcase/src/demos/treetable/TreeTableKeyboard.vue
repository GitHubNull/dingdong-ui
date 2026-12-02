<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-1.5 text-xs text-gray-600">
        <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">↑</kbd>
        <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">↓</kbd>
        <span>{{ t('移动', 'navigate') }}</span>
        <kbd class="ml-1 rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">←</kbd>
        <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">→</kbd>
        <span>{{ t('折叠 / 展开与父子移动', 'collapse / expand & parent-child') }}</span>
        <kbd class="ml-1 rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">Space</kbd>
        <span>/</span>
        <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">Enter</kbd>
        <span>{{ t('选择', 'select') }}</span>
        <kbd class="ml-1 rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">Shift + ↑↓</kbd>
        <span>{{ t('区间', 'range') }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">{{ t('已选', 'Selected') }}</span>
        <span
          class="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
          :class="selectedCount ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-500'"
        >{{ selectedCount }}</span>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selectedCount"
          @click="selectionKeys = {}"
        >
          {{ t('清除', 'Clear') }}
        </button>
      </div>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('点击任意行或按 Tab 把焦点移入表格（roving tabindex 默认落在第一行），随后：↑ / ↓ 移动，← 折叠或回到父节点，→ 展开或进入子节点，Space / Enter 切换选择，Shift + ↑ / ↓ 选择区间，Home / End 跳首末行。', 'Click a row or press Tab to focus the table (roving tabindex starts on the first row), then use ↑ / ↓ to move, ← to collapse or jump to the parent, → to expand or enter the child, Space / Enter to toggle, Shift + ↑ / ↓ for a range, Home / End for first / last row.') }}
    </p>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:selection-keys="selectionKeys"
      :value="nodes"
      selection-mode="multiple"
      :meta-key-selection="true"
      keyboard-navigation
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
      {{ t('对齐官方 Keyboard：selectionMode="multiple" + metaKeySelection，键盘即可完成导航、折叠展开、选择与 Shift 区间多选。', 'Official Keyboard: selectionMode="multiple" + metaKeySelection enables full keyboard navigation, expand / collapse, toggling and Shift range selection.') }}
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
const selectionKeys = ref<TreeTableSelectionKeys>({})

const selectedCount = computed(() => Object.values(selectionKeys.value).filter(state => state?.checked).length)
</script>
