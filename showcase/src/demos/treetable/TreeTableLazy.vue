<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-xs text-gray-600">
        {{ t('lazy + totalRecords=60：分页只加载 5 个根节点，展开根节点时以 setTimeout 模拟请求补齐子节点。', 'lazy + totalRecords=60: only 5 roots per page are loaded; expanding a root simulates a request with setTimeout before children arrive.') }}
      </span>
      <button type="button" :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']" :disabled="loading" @click="loadPage(first)">
        {{ t('刷新当前页', 'Refresh page') }}
      </button>
    </div>

    <GTreeTable
      v-model:first="first"
      v-model:expanded-keys="expandedKeys"
      :value="nodes"
      lazy
      paginator
      :rows="pageSize"
      :total-records="totalRecords"
      :loading="loading"
      row-hover
      :table-style="{ minWidth: '50rem' }"
      @page="onPage"
      @node-expand="onNodeExpand"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }">
        <template #body="{ node }">
          <span v-if="node.loading" class="inline-flex items-center gap-2 text-slate-500">
            <DdLoader class="animate-spin" size="14" />
            {{ node.name }}
          </span>
          <span v-else>{{ node.name }}</span>
        </template>
      </GColumn>
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Lazy Load：lazy 跳过本地筛选 / 排序 / 分页，totalRecords 由外部提供；翻页与 node-expand 都以延迟模拟远端请求，展开先显示「加载子节点…」占位行，随后替换为真实子节点。', 'Official Lazy Load: lazy skips local filtering / sorting / paging and totalRecords comes from outside; both paging and node-expand simulate remote calls with a delay, showing a "loading children" stub row before replacing it with real children.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { DdLoader } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass } from '../shared/data'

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

const PAGE_SIZE = 5
const TOTAL_RECORDS = 60
const pageSize = PAGE_SIZE
const totalRecords = TOTAL_RECORDS

const first = ref(0)
const loading = ref(true)
const nodes = ref<TreeNode[]>([])
const expandedKeys = ref<Record<string, boolean>>({})
const timers: number[] = []

function schedule(action: () => void, delay: number): void {
  const id = window.setTimeout(() => {
    timers.splice(timers.indexOf(id), 1)
    action()
  }, delay)
  timers.push(id)
}

function stubNode(key: string): TreeNode {
  return { key: `${key}__stub`, name: t('加载子节点…', 'Loading children…'), size: '—', type: 'stub', loading: true }
}

function makeRoot(index: number): TreeNode {
  const key = `item-${index}`
  return {
    key,
    name: t(`项目 ${index + 1}`, `Project ${index + 1}`),
    size: `${((index * 37) % 190) + 10}MB`,
    type: '文件夹',
    leaf: false,
    children: [stubNode(key)]
  }
}

function loadChildren(index: number): TreeNode[] {
  return Array.from({ length: 3 }, (_, j) => ({
    key: `item-${index}-${j}`,
    name: t(`需求文档 ${index + 1}-${j + 1}.docx`, `Document ${index + 1}-${j + 1}.docx`),
    size: `${(((index + 1) * (j + 3) * 13) % 90) + 10}KB`,
    type: '文档'
  }))
}

function loadPage(startFirst: number): void {
  loading.value = true
  schedule(() => {
    nodes.value = Array.from({ length: PAGE_SIZE }, (_, i) => makeRoot(startFirst + i))
    loading.value = false
  }, 600)
}

function onPage(event: { first: number }): void {
  first.value = event.first
  loadPage(event.first)
}

function onNodeExpand(node: TreeNode): void {
  const key = String(node.key)
  if (!node.children?.[0]?.loading) return
  const index = Number(key.replace('item-', ''))
  schedule(() => {
    nodes.value = nodes.value.map(item => (String(item.key) === key ? { ...item, children: loadChildren(index) } : item))
  }, 800)
}

onMounted(() => loadPage(0))

onUnmounted(() => {
  timers.forEach(id => window.clearTimeout(id))
  timers.length = 0
})
</script>
