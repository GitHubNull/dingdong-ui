<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('空数据状态', 'Empty state') }}</span>
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs text-gray-500">{{ t('当前节点数', 'Nodes') }}：{{ nodes.length }}</span>
        <button v-if="nodes.length" type="button" :class="btnClass" @click="nodes = []">
          {{ t('清空数据', 'Clear data') }}
        </button>
      </div>
    </div>

    <GTreeTable :value="nodes" row-hover :table-style="{ minWidth: '50rem' }">
      <template #empty>
        <div class="flex flex-col items-center gap-3 px-4 py-10 text-center">
          <span class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <DdEmptyBox size="24" />
          </span>
          <div class="space-y-1">
            <p class="m-0 text-sm font-medium text-slate-700">{{ t('暂无文件', 'No files yet') }}</p>
            <p class="m-0 text-xs text-slate-500">
              {{ t('当前目录为空，先创建一个文件夹开始整理。', 'This directory is empty. Create a folder to get started.') }}
            </p>
          </div>
          <button type="button" :class="btnClass" @click="addFolder">
            <span class="inline-flex items-center gap-1.5">
              <RiFolderAddLine size="14" />
              {{ t('新建文件夹', 'New folder') }}
            </span>
          </button>
        </div>
      </template>
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Empty：value 为空数组时渲染 #empty 插槽（自定义图标、文案与操作按钮），清空后即时回到空状态。', 'Official Empty: when value is an empty array the #empty slot renders (custom icon, copy and action button), and clearing the data returns to the empty state immediately.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdEmptyBox } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiFolderAddLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass } from '../shared/data'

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

const nodes = ref<TreeNode[]>([])
const seq = ref(1)

function addFolder(): void {
  const index = seq.value++
  nodes.value = [
    ...nodes.value,
    {
      key: `folder-${index}`,
      name: t(`新建文件夹 ${index}`, `New folder ${index}`),
      size: '—',
      type: '文件夹',
      owner: '—'
    }
  ]
}
</script>
