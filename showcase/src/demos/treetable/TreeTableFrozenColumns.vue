<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t('名称列冻结在左侧、操作列冻结在右侧，横向滚动时两端固定。', 'The Name column is frozen left and Actions frozen right; both stay pinned during horizontal scroll.') }}</span>
      <span>{{ actionMessage || t('点击操作列按钮查看反馈', 'Click an action to see feedback') }}</span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      :value="nodes"
      scrollable
      scroll-height="320px"
      row-hover
      :table-style="{ minWidth: '64rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" frozen :style="{ width: '18rem' }">
        <template #body="{ node }">
          <span class="inline-flex min-w-0 items-center gap-1.5">
            <DdFolder v-if="node.children?.length" class="shrink-0 text-amber-500" size="16" />
            <DdFileText v-else class="shrink-0 text-slate-400" size="16" />
            <span class="truncate font-medium">{{ node.name }}</span>
          </span>
        </template>
      </GColumn>
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
      <GColumn field="owner" :header="t('负责人', 'Owner')" :style="{ minWidth: '9rem' }" />
      <GColumn :header="t('节点键', 'Key')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <code class="text-xs text-slate-500">{{ node.key }}</code>
        </template>
      </GColumn>
      <GColumn frozen align-frozen="right" :header="t('操作', 'Actions')" :style="{ width: '9rem' }">
        <template #body="{ node }">
          <span class="inline-flex items-center gap-1 text-xs">
            <button type="button" class="text-blue-600 hover:underline" @click="onAction('open', node)">{{ t('打开', 'Open') }}</button>
            <span class="text-slate-300">·</span>
            <button type="button" class="text-blue-600 hover:underline" @click="onAction('share', node)">{{ t('分享', 'Share') }}</button>
          </span>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Frozen Columns：frozen + align-frozen="right" 固定两端；冻结偏移按列的显式宽度累计，因此两列都声明了 width（18rem / 9rem）。', 'Official Frozen Columns: frozen + align-frozen="right" pins both ends; frozen offsets accumulate explicit widths, so both columns declare width (18rem / 9rem).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdFileText, DdFolder } from '../../../../src/components/ui/icon/ddCompatIcons'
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
const expandedKeys = ref<Record<string, boolean>>({ n1: true, n9: true })
const actionMessage = ref('')

function onAction(kind: 'open' | 'share', node: TreeNode): void {
  actionMessage.value =
    kind === 'open'
      ? t(`打开：${node.name}`, `Open: ${node.name}`)
      : t(`分享：${node.name}`, `Share: ${node.name}`)
}
</script>
