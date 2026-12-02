<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t('表格总宽超出容器时出现横向滚动条（table-style min-width + 列 min-width）。', 'A horizontal scrollbar appears when the table exceeds its container (table-style min-width + per-column min-width).') }}</span>
      <span>{{ t('左右滑动查看全部 7 列', 'Scroll sideways for all 7 columns') }}</span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      :value="nodes"
      scrollable
      scroll-height="320px"
      row-hover
      :table-style="{ minWidth: '72rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '16rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '8rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '8rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
      <GColumn field="owner" :header="t('负责人', 'Owner')" :style="{ minWidth: '8rem' }" />
      <GColumn :header="t('节点键', 'Key')" :style="{ minWidth: '10rem' }">
        <template #body="{ node }">
          <code class="text-xs text-slate-500">{{ node.key }}</code>
        </template>
      </GColumn>
      <GColumn :header="t('层级', 'Level')" :style="{ minWidth: '8rem' }">
        <template #body="{ level }">{{ level }}</template>
      </GColumn>
      <GColumn :header="t('有子节点', 'Has Children')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          {{ node.children?.length ? t('是', 'Yes') : t('否', 'No') }}
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Horizontal：多列 + 列 min-width 撑开宽表，横向滚动查看节点键、层级与是否有子节点；表头随纵向滚动固定。', 'Official Horizontal: many columns with min-width produce a wide table; scroll sideways to inspect key, level and has-children while the header stays fixed vertically.') }}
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

const nodes = ref<TreeNode[]>(createTreeTableNodes())
const expandedKeys = ref<Record<string, boolean>>({ n1: true })
</script>
