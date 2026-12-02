<template>
  <div class="space-y-2">
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:value="dndNodes"
        v-model:expanded-keys="dndExpanded"
        draggable-nodes
        droppable-nodes
        :aria-label="t('单节点拖拽排序树', 'Single-node drag and drop tree')"
        @node-drop="onDrop"
      />
    </div>
    <p class="text-xs text-slate-500">
      {{ lastDrop || t('拖动「周报提醒」到「归档」试试', 'Try dragging “Weekly reminder” onto “Archive”') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('官方 Single（拖拽）：draggableNodes / droppableNodes 开启拖拽排序，v-model:value 接收新树，node-drop 返回拖拽 / 落点与位置。', 'Official Single (drag): draggableNodes / droppableNodes enable reordering, v-model:value receives the new tree and node-drop reports drag node, drop node and position.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type {
  TreeExpandedKeys,
  TreeNode,
  TreeNodeDropEvent
} from '../../../../src/components/ui/types/index.ts'
import { createDndTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const dndNodes = ref<TreeNode[]>(createDndTreeNodes())
const dndExpanded = ref<TreeExpandedKeys>({ inbox: true, archive: true })
const lastDrop = ref('')

function onDrop(event: TreeNodeDropEvent): void {
  const position =
    event.dropPosition === 0 ? t('内部', 'inside') : event.dropPosition === -1 ? t('之前', 'before') : t('之后', 'after')
  lastDrop.value = `${t('拖拽', 'Drop')}：「${event.dragNode?.label ?? ''}」→「${event.dropNode.label}」${position}`
}
</script>
