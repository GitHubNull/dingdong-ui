<template>
  <div class="space-y-2">
    <div class="flex justify-end">
      <button
        type="button"
        :class="btnClass"
        class="inline-flex items-center gap-1 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="loading"
        @click="refresh"
      >
        <DdRefresh size="14" />
        {{ t('刷新', 'Refresh') }}
      </button>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        :value="nodes"
        :loading="loading"
        loading-mode="mask"
        :aria-label="t('加载中的树', 'Tree with loading overlay')"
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
    <p class="text-xs text-gray-500">
      {{ t('官方 Overlay：loading 期间在整棵树上覆盖遮罩与加载图标，刷新按钮模拟 1.2s 数据请求。', 'Official Overlay: while loading, a mask with a spinner covers the tree; the refresh button simulates a 1.2s data request.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdFile, DdFolder, DdRefresh } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type { TreeExpandedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true })
const loading = ref(false)

function refresh(): void {
  if (loading.value) return
  loading.value = true
  setTimeout(() => {
    nodes.value = createFileTreeNodes()
    loading.value = false
  }, 1200)
}
</script>
