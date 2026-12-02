<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('多列排序优先级', 'Multi-sort priority') }}</span>
      <div class="flex flex-wrap items-center gap-1.5">
        <span
          v-for="(meta, index) in multiSortMeta"
          :key="String(meta.field)"
          class="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-800"
        >
          <b class="inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">{{ index + 1 }}</b>
          {{ fieldLabel(meta.field) }} · {{ meta.order === -1 ? t('降序', 'desc') : t('升序', 'asc') }}
        </span>
        <span v-if="!multiSortMeta.length" class="text-xs text-gray-500">{{ t('点击列头加入排序', 'Click headers to add sort levels') }}</span>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!multiSortMeta.length"
          @click="multiSortMeta = []"
        >
          {{ t('清除', 'Clear') }}
        </button>
      </div>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:multi-sort-meta="multiSortMeta"
      :value="nodes"
      sort-mode="multiple"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" sortable :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" sortable :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" sortable :style="{ minWidth: '10rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
      <GColumn field="owner" :header="t('负责人', 'Owner')" sortable :style="{ minWidth: '9rem' }" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Multiple Columns：sort-mode="multiple" 时点击列头依次追加排序层级，列头徽标显示优先级；再次点击同列翻转方向。', 'Official Multiple Columns: with sort-mode="multiple", clicking headers appends sort levels and the header badge shows the priority; clicking the same column again flips its direction.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode, TreeTableSortMeta } from '../../../../src/components/ui/types/index.ts'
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
const multiSortMeta = ref<TreeTableSortMeta[]>([])

const fieldLabels: Record<string, [string, string]> = {
  name: ['名称', 'Name'],
  size: ['大小', 'Size'],
  type: ['类型', 'Type'],
  owner: ['负责人', 'Owner']
}

function fieldLabel(field: string | ((data: any) => any)): string {
  const label = fieldLabels[String(field)]
  return label ? t(label[0], label[1]) : String(field)
}
</script>
