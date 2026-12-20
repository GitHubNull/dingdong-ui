<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        :class="btnClass"
        class="inline-flex items-center gap-1 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!selectedKeys.length"
        @click="moveSelectedToArchive"
      >
        <DdDrag size="14" />
        {{ t('移入「归档」', 'Move into Archive') }}
      </button>
      <button
        type="button"
        :class="btnClass"
        class="disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!selectedKeys.length"
        @click="clearSelection"
      >
        {{ t('清除选择', 'Clear') }}
      </button>
      <span class="text-xs text-slate-500">{{ t('已选', 'Selected') }} {{ selectedKeys.length }}</span>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:value="nodes"
        v-model:expanded-keys="expandedKeys"
        v-model:selection-keys="selectionKeys"
        selection-mode="multiple"
        draggable-nodes
        droppable-nodes
        highlight-on-select
        :aria-label="t('多选拖拽邮件树', 'Multi-select drag mail tree')"
        @node-drop="onDrop"
      />
    </div>
    <p class="text-xs text-slate-500">
      {{ lastAction || t('选中多个节点后点「移入归档」，或直接拖动单个节点到目标。', 'Select nodes then use Move into Archive, or drag a single node onto a target.') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('官方 Multiple（拖拽）：HTML5 拖拽一次只携带一个节点，多选后可批量移入归档；node-drop 后 v-model:value 已提交新树。', 'Official Multiple (drag): HTML5 drag carries one node at a time; multi-select supports the bulk move, and node-drop has already committed the new tree through v-model:value.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdDrag } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type {
  TreeExpandedKeys,
  TreeNode,
  TreeNodeDropEvent,
  TreeSelectionKeys
} from '../../../../src/components/ui/types/index.ts'
import { btnClass, createDndTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createDndTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ inbox: true, archive: true })
const selectionKeys = ref<TreeSelectionKeys>({})
const lastAction = ref('')

const selectedKeys = computed(() =>
  Object.keys(selectionKeys.value ?? {}).filter(key => selectionKeys.value[key]?.checked)
)

function clearSelection(): void {
  selectionKeys.value = {}
}

function findNodeRef(list: TreeNode[], key: string): TreeNode | null {
  for (const node of list) {
    if (String(node.key) === key) return node
    if (node.children) {
      const hit = findNodeRef(node.children, key)
      if (hit) return hit
    }
  }
  return null
}

function containsNode(ancestor: TreeNode, node: TreeNode): boolean {
  return !!ancestor.children?.some(child => child === node || containsNode(child, node))
}

function removeNode(list: TreeNode[], target: TreeNode): TreeNode[] {
  const result: TreeNode[] = []
  for (const node of list) {
    if (node === target) continue
    result.push(node.children?.length ? { ...node, children: removeNode(node.children, target) } : node)
  }
  return result
}

function insertInside(list: TreeNode[], target: TreeNode, insert: TreeNode): TreeNode[] {
  const result: TreeNode[] = []
  for (const node of list) {
    if (node === target) {
      result.push({ ...node, children: [...(node.children ?? []), insert] })
      continue
    }
    result.push(
      node.children?.length ? { ...node, children: insertInside(node.children, target, insert) } : node
    )
  }
  return result
}

function moveSelectedToArchive(): void {
  const keys = selectedKeys.value
  if (!keys.length) return
  let next = nodes.value
  let moved = 0
  let skipped = 0
  for (const key of keys) {
    const target = findNodeRef(next, 'archive')
    const source = findNodeRef(next, key)
    if (
      !target ||
      !source ||
      source === target ||
      containsNode(target, source) ||
      containsNode(source, target)
    ) {
      skipped += 1
      continue
    }
    next = insertInside(removeNode(next, source), target, source)
    moved += 1
  }
  nodes.value = next
  selectionKeys.value = {}
  lastAction.value = moved
    ? t(
        `已将 ${moved} 个节点移入「归档」${skipped ? `（跳过 ${skipped} 个）` : ''}`,
        `Moved ${moved} node(s) into Archive${skipped ? ` (skipped ${skipped})` : ''}`
      )
    : t(
        '选中的节点无法移入「归档」：不能移动到自身、祖先或已位于归档中的节点。',
        'Selected nodes cannot be moved into Archive: self, ancestors and nodes already inside are skipped.'
      )
}

function onDrop(event: TreeNodeDropEvent): void {
  const position =
    event.dropPosition === 0 ? t('内部', 'inside') : event.dropPosition === -1 ? t('之前', 'before') : t('之后', 'after')
  lastAction.value = `${t('拖拽', 'Drop')}：「${event.dragNode?.label ?? ''}」→「${event.dropNode.label}」${position}`
}
</script>
