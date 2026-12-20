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
        :value="loading ? placeholders : nodes"
        :aria-label="t('骨架加载的树', 'Skeleton-loading tree')"
      >
        <template #default="{ node }">
          <GSkeleton
            v-if="loading"
            class="w-full"
            size="small"
            :title="false"
            :paragraph="{ rows: 1, widths: ['45%'] }"
            :avatar="skeletonAvatar"
            aria-hidden="true"
          />
          <template v-else>
            <DdFolder
              v-if="node.children && node.children.length"
              class="shrink-0 text-amber-500"
              size="14"
            />
            <DdFile v-else class="shrink-0 text-slate-400" size="14" />
            <span class="truncate">{{ node.label }}</span>
          </template>
        </template>
      </GTree>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Skeleton：组件无内置骨架插槽，加载期间改为 6 个占位节点并用 GSkeleton 自绘骨架行，刷新按钮切换 loading 视觉。', 'Official Skeleton: the component has no built-in skeleton slot, so loading swaps in six placeholder nodes rendered as GSkeleton rows, toggled by the refresh button.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { DdFile, DdFolder, DdRefresh } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GSkeleton, GTree } from '../../../../src/components/ui/display/index.ts'
import type { TreeExpandedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true })
const loading = ref(true)
const skeletonAvatar = { size: 'small', shape: 'circle' } as const

const placeholders: TreeNode[] = Array.from({ length: 6 }, (_, i) => ({
  key: `skeleton-${i}`,
  label: '',
  leaf: true
}))

function refresh(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1400)
}

onMounted(refresh)
</script>
