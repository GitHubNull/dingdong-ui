<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-2 text-sm">
      <span class="text-slate-500">{{ t('当前选中', 'Selected') }}：</span>
      <span v-if="selectedLabel" class="rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">
        {{ selectedLabel }}
      </span>
      <span v-else class="text-slate-400">{{ t('无', 'none') }}</span>
      <button
        type="button"
        :class="btnClass"
        class="disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!selectedLabel"
        @click="clearSelection"
      >
        {{ t('清除选择', 'Clear') }}
      </button>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        v-model:selection-keys="selectionKeys"
        :value="nodes"
        selection-mode="single"
        highlight-on-select
        :aria-label="t('单选文件树', 'Single-select file tree')"
      />
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Single：selectionMode="single" 时点击行单选，再次点击已选节点取消选择。', 'Official Single: with selectionMode="single" a row click selects it; clicking the selected node again clears it.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type {
  TreeExpandedKeys,
  TreeNode,
  TreeSelectionKeys
} from '../../../../src/components/ui/types/index.ts'
import { btnClass, createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true })
const selectionKeys = ref<TreeSelectionKeys>({})

const selectedLabel = computed(() => {
  const key = Object.keys(selectionKeys.value ?? {}).find(item => selectionKeys.value[item]?.checked)
  return key ? findLabel(nodes.value, key) : ''
})

function findLabel(list: TreeNode[], key: string): string {
  for (const node of list) {
    if (String(node.key) === key) return node.label
    const hit = node.children ? findLabel(node.children, key) : ''
    if (hit) return hit
  }
  return ''
}

function clearSelection(): void {
  selectionKeys.value = {}
}
</script>
