<template>
  <div class="space-y-2">
    <div class="flex items-center gap-2">
      <button
        type="button"
        :class="btnClass"
        class="inline-flex items-center gap-1 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="nodes.length === 0"
        @click="clearNodes"
      >
        <DdDelete size="14" />
        {{ t('清空数据', 'Clear') }}
      </button>
      <span class="text-xs text-slate-500">{{ t('当前节点', 'Nodes') }} {{ nodes.length }}</span>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        :value="nodes"
        :aria-label="t('空态文件树', 'Empty-state file tree')"
      >
        <template #empty>
          <div class="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <div class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <DdFolderOpen size="24" />
            </div>
            <p class="font-semibold text-slate-700">{{ t('还没有文件夹', 'No folders yet') }}</p>
            <p class="text-xs text-slate-500">
              {{ t('创建第一个文件夹，开始构建你的树。', 'Create your first folder to start building a tree.') }}
            </p>
            <button type="button" :class="btnClass" class="mt-1 inline-flex items-center gap-1" @click="loadSample">
              <RiFolderAddLine size="14" />
              {{ t('新建文件夹', 'New Folder') }}
            </button>
          </div>
        </template>
      </GTree>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Empty：value 为空数组时渲染 empty 插槽；插槽内的按钮恢复示例数据，顶部按钮再次清空以复现空态。', 'Official Empty: an empty value array renders the empty slot; the button inside restores sample data and the top button clears it again.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdDelete, DdFolderOpen } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiFolderAddLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type { TreeExpandedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>([])
const expandedKeys = ref<TreeExpandedKeys>({ '0': true })

function loadSample(): void {
  nodes.value = createFileTreeNodes()
}

function clearNodes(): void {
  nodes.value = []
}
</script>
