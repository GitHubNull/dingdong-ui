<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-xs text-slate-500">{{ t('匹配字段', 'Filter by') }}</span>
      <button
        v-for="option in fieldOptions"
        :key="option.value"
        type="button"
        :class="filterBy === option.value ? btnActiveClass : btnClass"
        @click="filterBy = option.value"
      >
        {{ option.label }}
      </button>
      <span class="ml-2 text-xs text-slate-500">{{ t('过滤模式', 'Filter mode') }}</span>
      <button
        v-for="mode in modeOptions"
        :key="mode.value"
        type="button"
        :class="filterMode === mode.value ? btnActiveClass : btnClass"
        @click="filterMode = mode.value"
      >
        {{ mode.label }}
      </button>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        :value="nodes"
        filter
        :filter-by="filterBy"
        :filter-mode="filterMode"
        :filter-placeholder="t('搜索节点（如 work / 会议）', 'Search nodes (e.g. work)')"
        :aria-label="t('可过滤文件树', 'Filterable file tree')"
      >
        <template #empty>
          <span class="text-sm text-slate-400">{{ t('没有匹配的节点', 'No options found.') }}</span>
        </template>
      </GTree>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Filter：filter 输入框按 filter-by（逗号分隔多字段）搜索；lenient 命中节点保留整棵子树，strict 仅保留命中链。试试 work / meeting / pdf。', 'Official Filter: the filter input searches filter-by fields (comma separated); lenient keeps a matched node’s whole subtree while strict keeps only the matched chain. Try work / meeting / pdf.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type {
  TreeExpandedKeys,
  TreeFilterMode,
  TreeNode
} from '../../../../src/components/ui/types/index.ts'
import {
  btnActiveClass,
  btnClass,
  createFileTreeNodes
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

/** 英文别名写入 data 字段，用于演示 filter-by 的多字段逗号分隔匹配 */
const ALIASES: Record<string, string> = {
  '0': 'apps applications',
  '0-0': 'calendar',
  '0-1': 'mail email',
  '0-2': 'memo notes',
  '1': 'documents docs',
  '1-0': 'work',
  '1-0-0': 'budget spreadsheet xlsx',
  '1-0-1': 'meeting minutes docx',
  '1-1': 'invoice pdf',
  '2': 'downloads'
}

function withAlias(list: TreeNode[]): TreeNode[] {
  return list.map(node => ({
    ...node,
    data: ALIASES[String(node.key)] ?? '',
    ...(node.children ? { children: withAlias(node.children) } : {})
  }))
}

const nodes = ref<TreeNode[]>(withAlias(createFileTreeNodes()))
const expandedKeys = ref<TreeExpandedKeys>({ '0': true, '1': true })
const filterBy = ref<string>('label,data')
const filterMode = ref<TreeFilterMode>('lenient')

const fieldOptions = computed(() => [
  { value: 'label', label: t('仅标签', 'Label only') },
  { value: 'label,data', label: t('标签+别名', 'Label + alias') }
])

const modeOptions = computed<{ value: TreeFilterMode; label: string }[]>(() => [
  { value: 'lenient', label: t('宽松', 'Lenient') },
  { value: 'strict', label: t('严格', 'Strict') }
])
</script>
