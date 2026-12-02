<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-3">
      <label class="inline-flex items-center gap-1.5 text-sm text-slate-600">
        <input v-model="metaKeySelection" type="checkbox" class="h-4 w-4 accent-blue-600" />
        MetaKey
      </label>
      <button
        type="button"
        :class="btnClass"
        class="disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!selectedLabels.length"
        @click="clearSelection"
      >
        {{ t('清除选择', 'Clear') }}
      </button>
      <span class="text-xs text-slate-500">{{ t('已选', 'Selected') }} {{ selectedLabels.length }}</span>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        v-model:selection-keys="selectionKeys"
        :value="nodes"
        selection-mode="multiple"
        :meta-key-selection="metaKeySelection"
        highlight-on-select
        :aria-label="t('多选文件树', 'Multiple-select file tree')"
      />
    </div>
    <div v-if="selectedLabels.length" class="flex flex-wrap gap-1">
      <span
        v-for="label in selectedLabels"
        :key="label"
        class="rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700"
      >
        {{ label }}
      </span>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Multiple：MetaKey 关闭时单击逐项切换；开启后需按住 Ctrl / ⌘ 才追加或取消选择，普通点击会替换为单选。', 'Official Multiple: with MetaKey off each click toggles a node; with it on you need Ctrl / Cmd to add or remove, while a plain click replaces the selection.') }}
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
const metaKeySelection = ref(false)

const selectedLabels = computed(() =>
  Object.keys(selectionKeys.value ?? {})
    .filter(key => selectionKeys.value[key]?.checked)
    .map(key => findLabel(nodes.value, key))
)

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
