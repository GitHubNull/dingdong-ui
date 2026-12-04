<template>
  <li class="g-orgchart__item" :class="{ 'g-orgchart__item--root': path.length === 1 }" role="treeitem" :aria-expanded="collapsible && hasChildren ? !collapsed : undefined">
    <div
      class="g-orgchart__node"
      :class="{
        'g-orgchart__node--selectable': selectable,
        'g-orgchart__node--selected': selected,
        'g-orgchart__node--partial': partialSelected
      }"
      @click="api.onNodeClick(node, nodeKey, $event)"
    >
      <slot :node="node" :selected="selected" :partial-selected="partialSelected" :collapsed="collapsed" :toggle-selection="onToggleSelection" :label-class="labelClass">
        <input
          v-if="checkboxMode"
          type="checkbox"
          class="g-orgchart__checkbox"
          :checked="selected"
          :disabled="!selectable"
          :indeterminate.prop="partialSelected && !selected"
          :aria-label="String(node.label ?? '')"
          @click.stop
          @change="onToggleSelection"
        />
        <span class="g-orgchart__label" :class="labelClass">{{ node.label }}</span>
      </slot>
      <button
        v-if="collapsible && hasChildren"
        type="button"
        class="g-orgchart__toggler"
        :aria-label="collapsed ? t('ui.orgChart.expand') : t('ui.orgChart.collapse')"
        @click.stop="api.toggleCollapse(nodeKey)"
      >
        <slot name="toggleicon" :collapsed="collapsed">
          <RiAddLine v-if="collapsed" size="14" />
          <RiSubtractLine v-else size="14" />
        </slot>
      </button>
    </div>
    <ul v-if="hasChildren && !collapsed" class="g-orgchart__children" role="group">
      <OrgChartNode v-for="(child, index) in node.children" :key="childKey(child, index)" :node="child" :path="[...path, index]">
        <template v-if="$slots.default" #default="scope">
          <slot v-bind="scope" />
        </template>
        <template v-if="$slots.toggleicon" #toggleicon="scope">
          <slot name="toggleicon" v-bind="scope" />
        </template>
      </OrgChartNode>
    </ul>
  </li>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiAddLine, RiSubtractLine } from '@remixicon/vue'
import { G_ORG_CHART_API } from './orgChartContext'
import { nodeKey as resolveNodeKey } from './treeUtils'
import type { TreeNode } from '../types'

const { t } = useI18n()
const props = defineProps<{ node: TreeNode; path: number[] }>()
const api = inject(G_ORG_CHART_API)!
const slots = defineSlots<{
  default?: (scope: any) => any
  toggleicon?: (scope: { collapsed: boolean }) => any
}>()
void slots

const nodeKey = computed(() => resolveNodeKey(props.node, props.path))
const hasChildren = computed(() => (props.node.children?.length ?? 0) > 0)
const selected = computed(() => api.isSelected(nodeKey.value))
const partialSelected = computed(() => api.isPartialSelected(nodeKey.value))
const collapsed = computed(() => api.isCollapsed(nodeKey.value))
const selectable = computed(() => !props.node.disabled && props.node.selectable !== false && (!!api.props.selectionMode || !!api.props.selectable))
const checkboxMode = computed(() => api.props.selectionMode === 'checkbox')
const collapsible = computed(() => !!api.props.collapsible)

const labelClass = computed(() => [
  selected.value ? 'g-orgchart__label--selected' : '',
  partialSelected.value ? 'g-orgchart__label--partial' : ''
])

function childKey(child: TreeNode, index: number): string {
  return resolveNodeKey(child, [...props.path, index])
}

function onToggleSelection(event?: Event): void {
  event?.stopPropagation()
  api.toggleSelection(props.node, nodeKey.value, event)
}
</script>

<style scoped>
.g-orgchart__children {
  @apply relative flex justify-center m-0 p-0 list-none;
  padding-top: calc(var(--g-orgchart-gap-y) / 2);
}
.g-orgchart__children::before {
  content: '';
  @apply absolute left-1/2 top-0 border-l border-slate-200;
  height: calc(var(--g-orgchart-gap-y) / 2);
}
.g-orgchart__item {
  @apply relative list-none text-center;
  padding: calc(var(--g-orgchart-gap-y) / 2) calc(var(--g-orgchart-gap-x) / 2) 0;
}
.g-orgchart__item::before, .g-orgchart__item::after {
  content: '';
  @apply absolute top-0 border-t border-slate-200;
  width: 50%; height: calc(var(--g-orgchart-gap-y) / 2);
}
.g-orgchart__item::before { right: 50%; @apply border-r border-slate-200; }
.g-orgchart__item::after { left: 50%; }
.g-orgchart__item:first-child::before, .g-orgchart__item:last-child::after { border-top: 0; }
.g-orgchart__item:only-child::after,
.g-orgchart__item--root::before, .g-orgchart__item--root::after { display: none; }
.g-orgchart__node {
  @apply relative inline-flex flex-col items-center rounded-md border border-slate-200 bg-white;
  gap: var(--g-orgchart-density-gap, 6px);
  padding: var(--g-orgchart-density-py, 10px) var(--g-orgchart-density-px, 14px);
}
.g-orgchart__node--selectable { @apply cursor-pointer hover:border-blue-400; }
.g-orgchart__node--selected { @apply border-blue-500 bg-blue-50; }
.g-orgchart__node--partial { @apply border-blue-300 bg-blue-50/40; }
.g-orgchart__checkbox { @apply w-4 h-4 accent-blue-600 cursor-pointer shrink-0 mr-1 align-middle; }
.g-orgchart__label { @apply whitespace-nowrap; }
.g-orgchart__label--selected { @apply text-blue-900 font-medium; }
.g-orgchart__toggler {
  @apply absolute left-1/2 -translate-x-1/2 inline-flex items-center justify-center rounded-full border border-slate-300 bg-white text-slate-500 hover:text-slate-700;
  width: var(--g-orgchart-density-min-height, 24px);
  height: var(--g-orgchart-density-min-height, 24px);
  bottom: calc(var(--g-orgchart-density-min-height, 24px) / -2);
}
</style>
