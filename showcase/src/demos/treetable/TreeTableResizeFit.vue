<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t('Fit（默认）：拖拽列 +Δ，相邻列 -Δ，表格总宽保持不变。', 'Fit (default): dragging a column +Δ shrinks its neighbour -Δ so the table width stays the same.') }}</span>
      <span>{{ t('上次 delta', 'Last delta') }}：{{ lastDelta ?? '—' }}</span>
    </div>

    <GTreeTable
      :value="nodes"
      resizable-columns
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
      {{ t('对齐官方 Fit Mode：resizable-columns 默认 column-resize-mode="fit"；鼠标移到列头右缘出现拖拽手柄，拖拽后仅本列与右邻列此消彼长。', 'Official Fit Mode: resizable-columns defaults to column-resize-mode="fit"; hover the header right edge for the resize handle, and only the dragged column and its right neighbour trade width.') }}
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
