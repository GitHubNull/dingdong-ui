<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t('Expand：拖拽列只加宽自身，表格总宽随增量伸缩，相邻列不动。', 'Expand: dragging a column only widens itself; the table width grows by the delta and neighbours stay put.') }}</span>
      <span>{{ t('上次 delta', 'Last delta') }}：{{ lastDelta ?? '—' }}</span>
    </div>

    <GTreeTable
      :value="nodes"
      resizable-columns
      column-resize-mode="expand"
      show-gridlines
      row-hover
      :table-style="{ minWidth: '50rem' }"
      @column-resize-end="onResizeEnd"
    >
      <GColumn field="name" :header="t('名称', 'Name')" style="width: 34%" />
      <GColumn field="size" :header="t('大小', 'Size')" style="width: 22%" />
      <GColumn field="type" :header="t('类型', 'Type')" style="width: 22%" />
      <GColumn field="owner" :header="t('负责人', 'Owner')" style="width: 22%" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Expand Mode：column-resize-mode="expand" 时表格宽度 = 100% + 累计增量，横向空间不足时由表体滚动承接；每列最小宽度 40px。', 'Official Expand Mode: column-resize-mode="expand" sets table width to 100% + accumulated delta; when space runs out the body scrolls horizontally, with a 40px per-column floor.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
import { createTreeTableNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createTreeTableNodes())
const lastDelta = ref<number | null>(null)

function onResizeEnd(event: { delta: number }): void {
  lastDelta.value = event.delta
}
</script>
