<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" :class="btnClass" @click="expandAll">{{ t('全部展开', 'Expand all') }}</button>
        <button type="button" :class="btnClass" @click="collapsed">{{ t('全部收起', 'Collapse all') }}</button>
        <button type="button" :class="btnClass" @click="toggleProjectDocs">
          {{ t('切换「项目文档」', 'Toggle "项目文档"') }}
        </button>
      </div>
      <span class="text-xs text-gray-500">{{ t('受控展开节点数', 'Controlled expanded keys') }}：{{ expandedCount }}</span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      :value="nodes"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Controlled：expandedKeys 完全受控（v-model），按钮直接改写键集合即可批量展开 / 收起；行首箭头触发的 update:expandedKeys 也会回写外部状态。', 'Official Controlled: expandedKeys is fully controlled (v-model); buttons rewrite the key set to expand / collapse in bulk, and toggler clicks emit update:expandedKeys back to the outer state.') }}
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

const nodes = ref<TreeNode[]>(createTreeTableNodes())
const expandedKeys = ref<Record<string, boolean>>({})
const expandedCount = computed(() => Object.values(expandedKeys.value).filter(Boolean).length)

function collectKeys(list: TreeNode[], bucket: Record<string, boolean>): void {
  for (const node of list) {
    bucket[String(node.key)] = true
    if (node.children?.length) collectKeys(node.children, bucket)
  }
}

function expandAll(): void {
  const bucket: Record<string, boolean> = {}
  collectKeys(nodes.value, bucket)
  expandedKeys.value = bucket
}

function collapsed(): void {
  expandedKeys.value = {}
}

function toggleProjectDocs(): void {
  const next = { ...expandedKeys.value }
  if (next.n1) delete next.n1
  else next.n1 = true
  expandedKeys.value = next
}
</script>
