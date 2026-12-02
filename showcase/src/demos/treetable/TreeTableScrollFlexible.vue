<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t('外层定高 18rem 容器 + scroll-height="flex"：滚动区吃满表格剩余高度，随父容器变化。', 'Fixed 18rem parent + scroll-height="flex": the scroll area fills the remaining height of the table and follows its parent.') }}</span>
      <span>{{ t('拖动下方外层容器高度可观察自适应', 'Resize the outer box to see it adapt') }}</span>
    </div>

    <div class="h-72 overflow-hidden rounded-md border border-slate-200 bg-white">
      <GTreeTable
        v-model:expanded-keys="expandedKeys"
        :value="nodes"
        scrollable
        scroll-height="flex"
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
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Flexible：scroll-height="flex" 不写死像素高度，由父容器决定可视区；表头固定、表体滚动，窗口或容器缩放时自动重算。', 'Official Flexible: scroll-height="flex" avoids a hard-coded viewport height and fills its parent; the header stays fixed while the body scrolls and adapts as the container resizes.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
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

const nodes = ref<TreeNode[]>(createTreeTableNodes(20))
const expandedKeys = ref<Record<string, boolean>>({ 'root-0': true, 'root-1': true, 'root-2': true })
</script>
