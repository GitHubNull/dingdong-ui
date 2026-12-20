<template>
  <div class="space-y-2">
    <div class="max-w-md rounded-md border border-slate-200 bg-white">
      <GTree
        v-model:expanded-keys="expandedKeys"
        :value="nodes"
        :aria-label="t('项目文件树', 'Project file tree')"
      >
        <template #header>
          <div class="flex items-center justify-between text-sm">
            <span class="font-medium">{{ t('项目文件', 'Project files') }}</span>
            <span class="text-xs text-slate-500">{{ t('共', 'Total') }} {{ total }}</span>
          </div>
        </template>
        <template #default="{ node, expanded }">
          <DdFolderOpen
            v-if="node.children && expanded"
            class="shrink-0 text-amber-500"
            size="16"
          />
          <DdFolder v-else-if="node.children" class="shrink-0 text-amber-500" size="16" />
          <DdFileText v-else class="shrink-0 text-slate-400" size="16" />
          <span class="truncate">{{ node.label }}</span>
          <span
            v-if="node.children && node.children.length"
            class="shrink-0 rounded-full bg-slate-100 px-1.5 text-xs leading-5 text-slate-500"
          >
            {{ node.children.length }}
          </span>
        </template>
        <template #footer>
          <span class="text-xs text-slate-500">
            {{ t('默认插槽渲染图标、标签与子节点数徽标', 'Default slot renders icon, label and child-count badge') }}
          </span>
        </template>
      </GTree>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Content：默认插槽接收 { node, expanded } 自定义节点内容，header / footer 插槽补充标题与统计。', 'Official Content: the default slot receives { node, expanded } to customize node content; header / footer slots add title and stats.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdFileText, DdFolder, DdFolderOpen } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type { TreeExpandedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { collectKeys, createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true, '1': true })
const total = computed(() => collectKeys(nodes.value).length)
</script>
