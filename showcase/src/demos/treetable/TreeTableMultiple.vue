<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <label class="inline-flex items-center gap-1.5 text-sm text-gray-700">
          <input v-model="metaKey" type="checkbox" class="h-4 w-4 accent-blue-600" />
          MetaKey
        </label>
        <span class="text-xs text-gray-500">
          {{ metaKey ? t('普通点击替换选择，Ctrl / Meta 点击增删', 'Plain click replaces selection; Ctrl / Meta click toggles') : t('普通点击逐行切换选择', 'Plain click toggles each row') }}
        </span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">{{ t('已选', 'Selected') }}</span>
        <span
          class="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
          :class="selectedNames.length ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-500'"
        >{{ selectedNames.length }}</span>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selectedNames.length"
          @click="selectionKeys = {}"
        >
          {{ t('清除', 'Clear') }}
        </button>
      </div>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:selection-keys="selectionKeys"
      :value="nodes"
      selection-mode="multiple"
      :meta-key-selection="metaKey"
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
      {{ t('对齐官方 Multiple：selectionMode="multiple"；MetaKey 开启时普通点击替换、Ctrl / Meta 点击增删，关闭时普通点击逐项切换。', 'Official Multiple: selectionMode="multiple"; with MetaKey on, a plain click replaces the selection and Ctrl / Meta toggles rows, with it off a plain click toggles each row.') }}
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
const metaKey = ref(true)

const selectedNames = computed(() => {
  const names: string[] = []
  const visit = (list: TreeNode[]): void => {
    for (const node of list) {
      if (selectionKeys.value[String(node.key)]?.checked) names.push(String(node.name ?? node.label ?? ''))
      if (node.children?.length) visit(node.children)
    }
  }
  visit(nodes.value)
  return names
})
</script>
