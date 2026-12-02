<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm font-medium">{{ t('骨架屏占位', 'Skeleton placeholder') }}</span>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" :class="btnClass" :disabled="loading" @click="reload">{{ t('重新加载', 'Reload') }}</button>
        <button type="button" :class="btnClass" :disabled="!loading" @click="finishNow">{{ t('完成加载', 'Finish') }}</button>
      </div>
    </div>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      :value="loading ? skeletonRows : nodes"
      row-hover
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }">
        <template #body="{ node }">
          <GSkeleton v-if="loading" size="small" :title="false" :paragraph="{ rows: 1, widths: ['72%'] }" />
          <span v-else>{{ node.name }}</span>
        </template>
      </GColumn>
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GSkeleton v-if="loading" size="small" :title="false" :paragraph="{ rows: 1, widths: ['48%'] }" />
          <span v-else>{{ node.size }}</span>
        </template>
      </GColumn>
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '9rem' }">
        <template #body="{ node }">
          <GSkeleton v-if="loading" size="small" :title="false" :paragraph="{ rows: 1, widths: ['40%'] }" />
          <GBadge v-else :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Loading Skeleton：加载期间 value 切换为自造占位节点行，列 body 插槽渲染 GSkeleton 条状占位；两秒后自动替换为真实数据。', 'Official Loading Skeleton: during loading, value switches to generated placeholder rows whose column body slots render GSkeleton bars; real data replaces them after two seconds.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GSkeleton, GTreeTable } from '../../../../src/components/ui/display/index.ts'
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
const expandedKeys = ref<Record<string, boolean>>({})
const loading = ref(true)
const skeletonRows = Array.from({ length: 8 }, (_, index) => ({
  key: `skeleton-${index}`,
  name: '',
  size: '',
  type: ''
}))

let timer: ReturnType<typeof setTimeout> | null = null

function schedule(): void {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    loading.value = false
    timer = null
  }, 2000)
}

function reload(): void {
  loading.value = true
  schedule()
}

function finishNow(): void {
  if (timer) clearTimeout(timer)
  timer = null
  loading.value = false
}

schedule()

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>
