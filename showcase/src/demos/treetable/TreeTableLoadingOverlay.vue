<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('远程加载模拟', 'Simulated remote loading') }}</span>
      <button type="button" :class="btnClass" :disabled="loading" @click="refresh">
        <span class="inline-flex items-center gap-1.5">
          <DdRefresh size="14" :class="loading ? 'animate-spin' : ''" />
          {{ loading ? t('加载中…', 'Loading…') : t('刷新数据', 'Refresh') }}
        </span>
      </button>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      :value="nodes"
      :loading="loading"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <template #loading>
        <span class="inline-flex items-center gap-2 rounded-md bg-white/90 px-3 py-2 text-sm text-slate-600 shadow">
          <DdLoader class="animate-spin text-blue-600" size="18" />
          {{ t('正在加载数据…', 'Loading data…') }}
        </span>
      </template>
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Loading：loading 为 true 时默认渲染遮罩层（loadingMode="mask"），#loading 插槽可替换遮罩内容；改 loadingMode="icon" 则退化为表格内单行提示。', 'Official Loading: while loading is true a mask overlay is rendered by default (loadingMode="mask") and the #loading slot replaces its content; loadingMode="icon" degrades to a single in-table row.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { DdLoader, DdRefresh } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createTreeTableNodes } from '../shared/data'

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
const expandedKeys = ref<Record<string, boolean>>({ n1: true })
const loading = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

function refresh(): void {
  loading.value = true
  timer = setTimeout(() => {
    nodes.value = createTreeTableNodes()
    loading.value = false
    timer = null
  }, 1200)
}

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>
