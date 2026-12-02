<template>
  <div class="space-y-2">
    <GTreeTable :value="nodes" :table-style="{ minWidth: '50rem' }">
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '10rem' }" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic：首个数据列自带展开器，点击行首箭头展开 / 收起层级；不附加选择、排序与分页。', 'Official Basic: the first data column carries the expander; click the arrow to expand or collapse levels. No selection, sorting or pagination is attached.') }}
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
</script>
