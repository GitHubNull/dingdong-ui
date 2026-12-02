<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <input
          v-model="keyword"
          type="search"
          :class="inputClass"
          :placeholder="t('按名称搜索（contains）', 'Search name (contains)')"
          :aria-label="t('按名称搜索', 'Search by name')"
          @input="syncFilters"
        />
        <select v-model="typeFilter" :class="inputClass" :aria-label="t('按类型过滤', 'Filter by type')" @change="syncFilters">
          <option value="">{{ t('全部类型', 'Any type') }}</option>
          <option v-for="option in typeOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!hasFilter"
          @click="clearFilters"
        >
          {{ t('清空条件', 'Clear') }}
        </button>
      </div>
      <span class="text-xs text-gray-500">{{ activeSummary }}</span>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:filters="filters"
      :value="nodes"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" filter-match-mode="contains" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" filter-match-mode="equals" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
      <GColumn field="owner" :header="t('负责人', 'Owner')" :style="{ minWidth: '9rem' }" />
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Filter：外部搜索框写 filters = { name: { value, matchMode: "contains" }, type: { value, matchMode: "equals" } }，表头筛选行（内置）同步生效；默认 lenient 模式，命中节点保留整棵子树，未命中的父节点只保留命中路径。', 'Official Filter: the external inputs write filters = { name: { value, matchMode: "contains" }, type: { value, matchMode: "equals" } } and the built-in header filter row works too; lenient mode keeps the whole subtree of a match and only the matching path of non-matching parents.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode, TreeTableFilterMeta } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createTreeTableNodes, inputClass } from '../shared/data'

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
const expandedKeys = ref<Record<string, boolean>>({ n1: true, n9: true })
const filters = ref<TreeTableFilterMeta>({})
const keyword = ref('')
const typeFilter = ref('')

const typeOptions = [
  { value: '文件夹', label: '文件夹 / Folder' },
  { value: '文档', label: '文档 / Document' },
  { value: '设计稿', label: '设计稿 / Design' },
  { value: '图片', label: '图片 / Image' },
  { value: '代码', label: '代码 / Code' },
  { value: '表格', label: '表格 / Sheet' }
]

const hasFilter = computed(() => !!keyword.value.trim() || !!typeFilter.value)
const activeSummary = computed(() => {
  const parts: string[] = []
  if (keyword.value.trim()) parts.push(`${t('名称包含', 'name contains')} “${keyword.value.trim()}”`)
  if (typeFilter.value) parts.push(`${t('类型等于', 'type equals')} ${typeFilter.value}`)
  return parts.length ? parts.join(' · ') : t('当前无外部筛选条件', 'No external filter')
})

function syncFilters(): void {
  const next: TreeTableFilterMeta = {}
  const query = keyword.value.trim()
  if (query) next.name = { value: query, matchMode: 'contains' }
  if (typeFilter.value) next.type = { value: typeFilter.value, matchMode: 'equals' }
  filters.value = next
}

function clearFilters(): void {
  keyword.value = ''
  typeFilter.value = ''
  filters.value = {}
}
</script>
