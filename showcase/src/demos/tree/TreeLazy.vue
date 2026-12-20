<template>
  <div class="space-y-2">
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        :value="nodes"
        loading-mode="icon"
        :aria-label="t('懒加载树', 'Lazy-loaded tree')"
        @node-expand="onNodeExpand"
      >
        <template #default="{ node, expanded }">
          <DdFolderOpen
            v-if="expanded && (node.children?.length || node.leaf === false)"
            class="shrink-0 text-amber-500"
            size="14"
          />
          <DdFolder
            v-else-if="node.children?.length || node.leaf === false"
            class="shrink-0 text-amber-500"
            size="14"
          />
          <DdFile v-else class="shrink-0 text-slate-400" size="14" />
          <span class="truncate">{{ node.label }}</span>
        </template>
      </GTree>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Lazy：首次展开时 node-expand 携带节点，node.loading 期间展开钮显示加载图标；替换 value 后子节点出现。', 'Official Lazy: the first expand emits node-expand with the node; while node.loading is true the toggler shows a spinner, and replacing value reveals the children.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdFile, DdFolder, DdFolderOpen } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>([
  { key: '0', label: 'Node 0', leaf: false },
  { key: '1', label: 'Node 1', leaf: false },
  { key: '2', label: 'Node 2', leaf: false }
])

function onNodeExpand(node: TreeNode): void {
  if (node.children?.length || node.loading) return
  node.loading = true
  const key = String(node.key)
  setTimeout(() => {
    nodes.value = nodes.value.map(n =>
      String(n.key) === key
        ? {
            ...n,
            loading: false,
            children: Array.from({ length: 3 }, (_, i) => ({
              key: `${key}-${i}`,
              label: `Lazy ${n.label}-${i}`
            }))
          }
        : n
    )
  }, 600)
}
</script>
