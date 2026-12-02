<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">{{ t('事件日志', 'Event log') }}</span>
        <span class="text-xs text-gray-500">{{ t('node-select / node-unselect', 'node-select / node-unselect') }}</span>
      </div>
      <button
        type="button"
        :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
        :disabled="!events.length"
        @click="events = []"
      >
        {{ t('清空日志', 'Clear log') }}
      </button>
    </div>

    <ul v-if="events.length" class="space-y-1" aria-live="polite">
      <li
        v-for="event in events"
        :key="event.id"
        class="flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs"
        :class="event.kind === 'select' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-800'"
      >
        <span class="font-mono font-semibold">{{ event.kind === 'select' ? 'node-select' : 'node-unselect' }}</span>
        <span>{{ event.name }}</span>
      </li>
    </ul>
    <p v-else class="text-xs text-gray-400">{{ t('点击行触发选择事件。', 'Click a row to fire selection events.') }}</p>

    <GTreeTable
      v-model:expanded-keys="expandedKeys"
      v-model:selection-keys="selectionKeys"
      :value="nodes"
      selection-mode="single"
      :meta-key-selection="false"
      row-hover
      :table-style="{ minWidth: '50rem' }"
      @node-select="logEvent('select', $event)"
      @node-unselect="logEvent('unselect', $event)"
    >
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '17rem' }" />
      <GColumn field="size" :header="t('大小', 'Size')" :style="{ minWidth: '10rem' }" />
      <GColumn field="type" :header="t('类型', 'Type')" :style="{ minWidth: '10rem' }">
        <template #body="{ node }">
          <GBadge :variant="typeVariant(node.type)" size="sm">{{ node.type }}</GBadge>
        </template>
      </GColumn>
    </GTreeTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Events：单选模式下监听 node-select / node-unselect 并记录节点名；再次点击已选行会触发 unselect。', 'Official Events: in single mode, node-select / node-unselect are logged with the node name; clicking the selected row again fires unselect.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GBadge, GColumn, GTreeTable } from '../../../../src/components/ui/display/index.ts'
import type { TreeNode, TreeTableSelectionKeys } from '../../../../src/components/ui/types/index.ts'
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

interface SelectionLog {
  id: number
  kind: 'select' | 'unselect'
  name: string
}

const nodes = ref<TreeNode[]>(createTreeTableNodes())
const expandedKeys = ref<Record<string, boolean>>({ n1: true })
const selectionKeys = ref<TreeTableSelectionKeys>({})
const events = ref<SelectionLog[]>([])
let eventSeq = 0

function logEvent(kind: 'select' | 'unselect', node: TreeNode): void {
  eventSeq += 1
  events.value = [{ id: eventSeq, kind, name: String(node?.name ?? node?.label ?? '') }, ...events.value].slice(0, 6)
}
</script>
