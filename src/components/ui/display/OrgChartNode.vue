<template>
  <li class="g-orgchart__item" role="treeitem" :aria-expanded="collapsible && hasChildren ? !collapsed : undefined">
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
const selectable = computed(() => !!api.props.selectionMode || !!api.props.selectable)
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
  api.toggleSelection(props.node, nodeKey.value, event)
}
</script>
