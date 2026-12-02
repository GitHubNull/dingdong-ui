<template>
  <div class="space-y-2">
    <GTreeTable
      :value="nodes"
      paginator
      :rows="5"
      :rows-per-page-options="[5, 10, 25]"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '10rem' }" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic（分页）：paginator + rows=5 + rowsPerPageOptions=[5,10,25]，共 50 个根节点，每页只切根节点、子节点随展开显示。', 'Official Basic (pagination): paginator + rows=5 + rowsPerPageOptions=[5,10,25] over 50 root nodes; paging slices root nodes only and children follow their parent.') }}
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

const nodes = ref<TreeNode[]>(createTreeTableNodes(50))
</script>
