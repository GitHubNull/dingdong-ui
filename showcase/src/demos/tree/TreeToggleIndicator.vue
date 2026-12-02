<template>
  <div class="space-y-2">
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        :value="nodes"
        :aria-label="t('自定义展开指示器的树', 'Tree with custom toggle indicators')"
      >
        <template #nodetoggleicon="{ expanded }">
          <RiIndeterminateCircleLine v-if="expanded" class="text-sky-600" size="16" />
          <RiAddCircleLine v-else class="text-sky-600" size="16" />
        </template>
      </GTree>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Toggle Indicator：nodetoggleicon 插槽接收 expanded，用减号 / 加号圆钮替换默认箭头。', 'Official Toggle Indicator: the nodetoggleicon slot receives expanded and swaps the arrow for minus / plus circle buttons.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RiAddCircleLine, RiIndeterminateCircleLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type { TreeExpandedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true })
</script>
