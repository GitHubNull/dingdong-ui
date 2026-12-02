<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t('scrollable + scroll-height="240px"：表头固定，表体纵向滚动。', 'scrollable + scroll-height="240px": fixed header, vertically scrolling body.') }}</span>
      <span>{{ t('共', 'Total') }} {{ nodes.length }} {{ t('个根节点', 'root nodes') }}</span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      :value="nodes"
      scrollable
      scroll-height="240px"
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
      {{ t('对齐官方 Vertical：scrollable 让表头固定、表体独立滚动，scroll-height 取 240px；展开子节点后滚动区高度不变。', 'Official Vertical: scrollable fixes the header while the body scrolls on its own; scroll-height is 240px and expanding children never changes the viewport height.') }}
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
const expandedKeys = ref<Record<string, boolean>>({ 'root-0': true, 'root-1': true })
</script>
