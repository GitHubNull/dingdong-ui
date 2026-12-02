<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <span class="text-xs text-slate-500">{{ t('最近 6 条事件', 'Last 6 events') }}</span>
      <button
        type="button"
        :class="btnClass"
        class="disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!logs.length"
        @click="clearLog"
      >
        {{ t('清空日志', 'Clear log') }}
      </button>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:value="nodes"
        v-model:expanded-keys="expandedKeys"
        v-model:selection-keys="selectionKeys"
        selection-mode="single"
        draggable-nodes
        droppable-nodes
        :aria-label="t('事件日志树', 'Event log tree')"
        @node-expand="logNode('展开', 'expand', $event, 'text-emerald-600')"
        @node-collapse="logNode('收起', 'collapse', $event, 'text-amber-600')"
        @node-select="logNode('选择', 'select', $event, 'text-sky-600')"
        @node-unselect="logNode('取消', 'unselect', $event, 'text-rose-600')"
        @node-click="logClick"
        @node-drop="logDrop"
      />
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2 text-xs">
      <p v-if="!logs.length" class="text-slate-400">
        {{ t('暂无事件，展开 / 选择 / 拖拽节点试试。', 'No events yet — expand, select or drag a node.') }}
      </p>
      <ul v-else class="space-y-1">
        <li v-for="entry in logs" :key="entry.id" class="flex gap-2">
          <span class="w-7 shrink-0 text-slate-400">#{{ entry.id }}</span>
          <span class="w-10 shrink-0" :class="entry.tone">{{ entry.kind }}</span>
          <span class="text-slate-600">{{ entry.text }}</span>
        </li>
      </ul>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('官方 Events：node-expand / node-collapse / node-select / node-unselect / node-click / node-drop 全部写入日志，保留最近 6 条。', 'Official Events: node-expand / node-collapse / node-select / node-unselect / node-click / node-drop all append to the log, keeping the last six entries.') }}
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
  TreeNodeDropEvent,
  TreeSelectionKeys
} from '../../../../src/components/ui/types/index.ts'
import { btnClass, createFileTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createFileTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({ '0': true })
const selectionKeys = ref<TreeSelectionKeys>({})

interface LogEntry {
  id: number
  kind: string
  text: string
  tone: string
}

const logs = ref<LogEntry[]>([])
let seq = 0

function pushLog(kind: string, text: string, tone: string): void {
  seq += 1
  logs.value = [{ id: seq, kind, text, tone }, ...logs.value].slice(0, 6)
}

function logNode(kindZh: string, kindEn: string, node: TreeNode, tone: string): void {
  pushLog(t(kindZh, kindEn), node.label, tone)
}

function logClick(payload: { originalEvent: Event; node: TreeNode }): void {
  pushLog(t('点击', 'click'), payload.node.label, 'text-slate-500')
}

function logDrop(event: TreeNodeDropEvent): void {
  const position =
    event.dropPosition === 0 ? t('内部', 'inside') : event.dropPosition === -1 ? t('之前', 'before') : t('之后', 'after')
  pushLog(
    t('拖拽', 'drop'),
    `${event.dragNode?.label ?? ''} → ${event.dropNode.label}（${position}）`,
    'text-violet-600'
  )
}

function clearLog(): void {
  logs.value = []
}
</script>
