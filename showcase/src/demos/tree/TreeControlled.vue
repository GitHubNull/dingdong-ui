<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" :class="btnClass" class="inline-flex items-center gap-1" @click="expandAll">
        <RiExpandUpDownLine size="14" />
        {{ t('全部展开', 'Expand All') }}
      </button>
      <button type="button" :class="btnClass" class="inline-flex items-center gap-1" @click="collapseAll">
        <RiContractUpDownLine size="14" />
        {{ t('全部收起', 'Collapse All') }}
      </button>
      <button type="button" :class="btnClass" class="inline-flex items-center gap-1" @click="expandBranch">
        <RiGitBranchLine size="14" />
        {{ t('仅展开研发分支', 'Expand R&D branch') }}
      </button>
      <span class="text-xs text-slate-500">{{ t('已展开', 'Expanded') }} {{ expandedCount }}</span>
    </div>
    <div class="max-w-md rounded-md border border-slate-200 bg-white p-2">
      <GTree
        v-model:expanded-keys="expandedKeys"
        :value="nodes"
        :aria-label="t('受控展开的组织树', 'Controlled organization tree')"
        @node-expand="logNodeEvent('展开', 'expanded', $event)"
        @node-collapse="logNodeEvent('收起', 'collapsed', $event)"
      />
    </div>
    <ul v-if="logs.length" class="space-y-1 text-xs text-slate-500">
      <li v-for="entry in logs" :key="entry.id" class="flex gap-2">
        <span class="w-7 shrink-0 text-slate-400">#{{ entry.id }}</span>
        <span>{{ entry.text }}</span>
      </li>
    </ul>
    <p class="text-xs text-gray-500">
      {{ t('官方 Controlled：expandedKeys 完全受控，按钮直接改写展开键集；“仅展开研发分支”演示局部展开。', 'Official Controlled: expandedKeys is fully controlled; buttons rewrite the key map and the branch button expands a single path.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RiContractUpDownLine, RiExpandUpDownLine, RiGitBranchLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GTree } from '../../../../src/components/ui/display/index.ts'
import type { TreeExpandedKeys, TreeNode } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createTreeNodes } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const nodes = ref<TreeNode[]>(createTreeNodes())
const expandedKeys = ref<TreeExpandedKeys>({})
const expandedCount = computed(() => Object.keys(expandedKeys.value).length)

interface LogEntry {
  id: number
  text: string
}

const logs = ref<LogEntry[]>([])
let seq = 0

function pushLog(text: string): void {
  seq += 1
  logs.value = [{ id: seq, text }, ...logs.value].slice(0, 4)
}

function logNodeEvent(zh: string, en: string, node: TreeNode): void {
  pushLog(`${t(zh, en)}「${node.label}」`)
}

function collectExpandableKeys(list: TreeNode[], acc: TreeExpandedKeys = {}): TreeExpandedKeys {
  for (const node of list) {
    if (node.children?.length) {
      acc[String(node.key)] = true
      collectExpandableKeys(node.children, acc)
    }
  }
  return acc
}

function sameExpandedKeys(a: TreeExpandedKeys, b: TreeExpandedKeys): boolean {
  const keysA = Object.keys(a).filter(key => a[key])
  const keysB = Object.keys(b).filter(key => b[key])
  return keysA.length === keysB.length && keysA.every(key => !!b[key])
}

// 键集未变化时不改写也不记日志：重复点击同一按钮不应刷出相同的日志条目
function applyExpanded(next: TreeExpandedKeys, text: string): void {
  if (sameExpandedKeys(expandedKeys.value, next)) return
  expandedKeys.value = next
  pushLog(text)
}

function expandAll(): void {
  applyExpanded(collectExpandableKeys(nodes.value), t('全部展开', 'Expand all'))
}

function collapseAll(): void {
  applyExpanded({}, t('全部收起', 'Collapse all'))
}

function expandBranch(): void {
  applyExpanded({ hq: true, rd: true }, t('仅展开「研发中心」分支', 'Expand the R&D branch only'))
}
</script>
