<template>
  <div class="space-y-2">
    <GTreeTable :value="nodes" :table-style="{ minWidth: '50rem' }">
      <template #header>
        <div class="flex w-full flex-wrap items-center justify-between gap-2 py-1">
          <div>
            <p class="m-0 text-xl font-bold text-slate-900">{{ t('文件查看器', 'File Viewer') }}</p>
            <p class="m-0 text-xs text-slate-500">
              {{ t('表格级 header / footer 插槽 + 列级 #body 插槽组合。', 'Table-level header / footer slots combined with per-column #body slots.') }}
            </p>
          </div>
          <span class="text-xs text-slate-500">{{ t('节点总数', 'Nodes') }}：{{ nodeCount }}</span>
        </div>
      </template>

      <GColumn field="name" :header="t('名称', 'Name')" :style="{ width: '250px' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ width: '150px' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ width: '150px' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
      <GColumn :header="t('操作', 'Actions')" :style="{ width: '10rem' }">
        <template #body="{ node }">
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700"
              :aria-label="t('搜索', 'Search')"
              @click="onAction('search', node)"
            >
              <DdSearch size="14" />
            </button>
            <button
              type="button"
              class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white hover:bg-emerald-600"
              :aria-label="t('编辑', 'Edit')"
              @click="onAction('edit', node)"
            >
              <DdEdit size="14" />
            </button>
          </div>
        </template>
      </GColumn>

      <template #footer>
        <div class="flex w-full flex-wrap items-center gap-3 py-1">
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-md bg-amber-500 px-3 py-1 text-sm text-white hover:bg-amber-600"
            @click="reload"
          >
            <DdRefresh size="14" />
            {{ t('重新加载', 'Reload') }}
          </button>
          <span class="text-xs text-slate-500">{{ message || t('点击行内按钮查看操作反馈。', 'Click the row actions to see feedback.') }}</span>
        </div>
      </template>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Template：header / footer 表格级插槽、列 #body 插槽，以及无 field 的操作列（表头留空、不出现筛选输入）。', 'Official Template: table-level header / footer slots, per-column #body slots, and an action column without a field (empty header, no filter input).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdEdit, DdRefresh, DdSearch } from '../../../../src/components/ui/icon/ddCompatIcons'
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
const message = ref('')

const nodeCount = computed(() => countNodes(nodes.value))

function countNodes(list: TreeNode[]): number {
  return list.reduce((sum, node) => sum + 1 + (node.children ? countNodes(node.children) : 0), 0)
}

function onAction(kind: 'search' | 'edit', node: TreeNode): void {
  message.value =
    kind === 'search'
      ? t(`搜索：${node.name}`, `Search: ${node.name}`)
      : t(`编辑：${node.name}`, `Edit: ${node.name}`)
}

function reload(): void {
  nodes.value = createTreeTableNodes()
  message.value = t('已重新加载节点数据。', 'Node data reloaded.')
}
</script>
