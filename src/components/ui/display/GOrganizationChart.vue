<template>
  <div class="g-orgchart-wrap" :style="densityStyle">
    <ul class="g-orgchart" role="tree" :style="gapVars">
      <OrgChartNode v-for="(node, index) in roots" :key="rootKey(node, index)" :node="node" :path="[index]">
        <template v-if="$slots.default" #default="scope">
          <slot v-bind="scope" />
        </template>
        <template v-if="$slots.toggleicon" #toggleicon="scope">
          <slot name="toggleicon" v-bind="scope" />
        </template>
      </OrgChartNode>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref, useSlots, watch } from 'vue'
import OrgChartNode from './OrgChartNode.vue'
import { G_ORG_CHART_API, type OrgChartApi } from './orgChartContext'
import { isNodeChecked, isNodePartialChecked, nodeKey, toggleCheckState } from './treeUtils'
import type { OrganizationChartProps, TreeNode } from '../types'

const slots = useSlots()

import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

const props = withDefaults(defineProps<OrganizationChartProps & { density?: ContainerDensity }>(), {
  value: undefined,
  selectionKeys: undefined,
  selectionMode: undefined,
  collapsible: false,
  collapsedKeys: undefined,
  selectable: false,
  gap: undefined
})

const { tokens, densityStyle } = useDensity(() => props.density, 'container', 'g-orgchart')

const emit = defineEmits<{
  'update:selectionKeys': [keys: any]
  'update:collapsedKeys': [keys: any]
  'node-select': [node: any]
  'node-unselect': [node: any]
}>()

// ---------- 受控镜像 ----------
const selection = ref<Record<string, { checked?: boolean; partialChecked?: boolean }>>({})
const collapsed = ref<Record<string, boolean>>({})

watch(
  () => props.selectionKeys,
  value => {
    selection.value = { ...(value ?? {}) }
  },
  { immediate: true, deep: true }
)
watch(
  () => props.collapsedKeys,
  value => {
    collapsed.value = { ...(value ?? {}) }
  },
  { immediate: true, deep: true }
)

const roots = computed<TreeNode[]>(() => {
  if (!props.value) return []
  return Array.isArray(props.value) ? props.value : [props.value]
})

function rootKey(node: TreeNode, index: number): string {
  return nodeKey(node, [index])
}

// ---------- 选择 ----------
function isSelected(key: string): boolean {
  return isNodeChecked(selection.value, key)
}

function isPartialSelected(key: string): boolean {
  return isNodePartialChecked(selection.value, key)
}

function emitSelectEvent(selected: boolean, node: TreeNode): void {
  if (selected) emit('node-select', node)
  else emit('node-unselect', node)
}

function applySelection(next: Record<string, { checked?: boolean; partialChecked?: boolean }>): void {
  selection.value = next
  emit('update:selectionKeys', { ...next })
}

function toggleSelection(node: TreeNode, key: string, _event?: Event): void {
  const mode = props.selectionMode ?? (props.selectable ? 'single' : undefined)
  if (!mode || node.selectable === false || node.disabled) return
  if (mode === 'checkbox') {
    const checked = !isSelected(key)
    applySelection(toggleCheckState(selection.value, roots.value, key, checked))
    emitSelectEvent(checked, node)
    return
  }
  if (mode === 'single') {
    const wasSelected = isSelected(key)
    applySelection(wasSelected ? {} : { [key]: { checked: true, partialChecked: false } })
    emitSelectEvent(!wasSelected, node)
    return
  }
  // multiple：逐项切换
  const next = { ...selection.value }
  const wasSelected = isSelected(key)
  if (wasSelected) delete next[key]
  else next[key] = { checked: true, partialChecked: false }
  applySelection(next)
  emitSelectEvent(!wasSelected, node)
}

function onNodeClick(node: TreeNode, key: string, event: MouseEvent): void {
  if (!props.selectionMode && !props.selectable) return
  toggleSelection(node, key, event)
}

// ---------- 折叠 ----------
function isCollapsed(key: string): boolean {
  return !!collapsed.value[key]
}

function toggleCollapse(key: string): void {
  const next = { ...collapsed.value }
  if (next[key]) delete next[key]
  else next[key] = true
  collapsed.value = next
  emit('update:collapsedKeys', { ...next })
}

// ---------- 间距 ----------
const gapVars = computed(() => {
  const token = tokens.value
  const gap = props.gap ?? (token ? [token.px * 2, token.minHeight + token.gap * 2] : [40, 56])
  const [x, y] = Array.isArray(gap) ? [gap[0] ?? 40, gap[1] ?? 56] : [gap, gap]
  return { '--g-orgchart-gap-x': `${x}px`, '--g-orgchart-gap-y': `${y}px` }
})

const api: OrgChartApi = {
  props,
  slots,
  selection,
  collapsed,
  isSelected,
  isPartialSelected,
  isCollapsed,
  onNodeClick,
  toggleSelection,
  toggleCollapse
}
provide(G_ORG_CHART_API, api)
</script>

<style scoped src="./GOrganizationChart.styles.css"></style>
