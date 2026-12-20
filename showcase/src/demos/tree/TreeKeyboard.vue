<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
      <p class="flex flex-wrap items-center gap-1 text-xs text-slate-500">
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">Tab</kbd>
        {{ t('进入树', 'focus tree') }} ·
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">↑</kbd>
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">↓</kbd>
        {{ t('移动', 'navigate') }} ·
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">Home</kbd>
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">End</kbd>
        {{ t('首尾', 'first/last') }} ·
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">→</kbd>
        {{ t('展开/进子节点', 'expand/child') }} ·
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">←</kbd>
        {{ t('折叠/回父节点', 'collapse/parent') }} ·
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">Space</kbd>
        <kbd class="rounded bg-slate-200 px-1.5 py-0.5">Enter</kbd>
        {{ t('选择', 'select') }}
      </p>
      <span class="flex items-center gap-2 text-xs">
        <span class="font-medium text-slate-600">{{ t('已选', 'Selected') }}</span>
        <span
          class="rounded-full px-2 py-0.5"
          :class="selectedCount ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-600'"
        >
          {{ selectedCount }}
        </span>
      </span>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        v-model:selection-keys="selectionKeys"
        :value="nodes"
        selection-mode="multiple"
        keyboard-navigation
        :aria-label="t('键盘导航文件树', 'Keyboard-navigable file tree')"
        @node-select="lastSelected = $event.label"
      >
        <template #nodeicon="{ node }">
          <DdFolder
            v-if="node.children && node.children.length"
            class="text-amber-500"
            size="14"
          />
          <DdFile v-else class="text-slate-400" size="14" />
        </template>
      </GTree>
    </div>
    <p class="text-xs text-slate-500">
      {{ t('最近选择', 'Last selected') }}：{{ lastSelected || t('无', 'none') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('官方 Keyboard：keyboardNavigation 默认开启，Tab 进入树后方向键在可见节点间移动，Space / Enter 选择，焦点行带焦环。', 'Official Keyboard: keyboardNavigation is on by default; Tab enters the tree, arrows move across visible nodes and Space / Enter selects, with a focus ring on the focused row.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdFile, DdFolder } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type {
  TreeExpandedKeys,
  TreeNode,
  TreeSelectionKeys
} from '../../../../src/components/ui/types/index.ts'
import { createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true })
const selectionKeys = ref<TreeSelectionKeys>({})
const lastSelected = ref('')

const selectedCount = computed(
  () => Object.values(selectionKeys.value).filter(entry => entry?.checked).length
)
</script>
