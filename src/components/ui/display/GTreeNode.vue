<template>
  <li
    class="g-tree__node"
    role="treeitem"
    :aria-expanded="expandable ? expanded : undefined"
    :aria-selected="selected"
    :data-g-tree-key="key"
    :tabindex="ctx.keyboard.tabindexForKey(key)"
    @keydown="onKeydown"
    @focus="onFocus"
  >
    <div v-if="prevDropActive" class="g-tree__drop-point" aria-hidden="true" />
    <div
      class="g-tree__node-content"
      :class="{
        'g-tree__node-content--selected': selected,
        'g-tree__node-content--highlight': ctx.props.highlightOnSelect,
        'g-tree__node-content--drop-inside': insideDropActive,
        'g-tree__node-content--draggable': draggable
      }"
      :style="{ paddingLeft: `calc(${level * 1.25}rem + var(--g-tree-density-px, 0px))` }"
      :draggable="draggable"
      @click="ctx.onNodeClick($event, node, key)"
      @dragstart="onDragStart"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
      @dragend="onDragEnd"
    >
      <button
        v-if="expandable"
        type="button"
        class="g-tree__toggler"
        :aria-label="expanded ? t('ui.tree.collapse') : t('ui.tree.expand')"
        tabindex="-1"
        @click.stop="ctx.toggleNode($event, node, key)"
      >
        <ColumnSlot v-if="ctx.slots.nodetoggleicon" :slot="ctx.slots.nodetoggleicon" :scope="{ node, expanded }" />
        <RiLoader4Line v-else-if="node.loading && ctx.props.loadingMode === 'icon'" class="g-tree__toggler-spinner" size="14" />
        <RiArrowDownSLine v-else-if="expanded" size="14" />
        <RiArrowRightSLine v-else size="14" />
      </button>
      <span v-else class="g-tree__toggler g-tree__toggler--leaf" />
      <input
        v-if="checkboxMode"
        ref="checkboxRef"
        type="checkbox"
        class="g-tree__checkbox"
        :checked="checked"
        :disabled="node.selectable === false"
        :aria-label="checked ? t('ui.tree.deselect') : t('ui.tree.select')"
        @click.stop
        @change="ctx.onCheckboxChange($event, node, key)"
      />
      <span class="g-tree__node-body">
        <ColumnSlot v-if="nodeSlot" :slot="nodeSlot" :scope="slotScope" />
        <template v-else>
          <ColumnSlot v-if="ctx.slots.nodeicon" :slot="ctx.slots.nodeicon" :scope="{ node }" />
          <component :is="iconComponent" v-else-if="iconComponent" class="g-tree__node-icon" size="14" />
          <span class="g-tree__node-label">{{ node.label }}</span>
        </template>
      </span>
    </div>
    <div v-if="nextDropActive" class="g-tree__drop-point" aria-hidden="true" />
    <ul v-if="hasChildren && expanded" class="g-tree__children" role="group">
      <GTreeNode
        v-for="(child, childIndex) in node.children"
        :key="nodeKey(child, [...indexPath, childIndex])"
        :node="child"
        :index-path="[...indexPath, childIndex]"
        :level="level + 1"
        :index="childIndex"
      />
    </ul>
  </li>
</template>

<script setup lang="ts">
import { computed, inject, ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiArrowDownSLine, RiArrowRightSLine, RiLoader4Line } from '@remixicon/vue'
import ColumnSlot from './ColumnSlot'
import { G_TREE_CONTEXT, treeDragState } from './treeContext'
import { nodeKey } from './treeUtils'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import type { TreeNode } from '../types'

defineOptions({ name: 'GTreeNode' })

const props = defineProps<{
  node: TreeNode
  indexPath: number[]
  level: number
  index: number
}>()

const { t } = useI18n()
const ctx = inject(G_TREE_CONTEXT)!

const key = computed(() => nodeKey(props.node, props.indexPath))
const hasChildren = computed(() => (props.node.children?.length ?? 0) > 0)
// 官方 lazy 语义：leaf === false 但 children 尚未加载时也显示展开按钮
const expandable = computed(() => hasChildren.value || props.node.leaf === false)
const expanded = computed(() => ctx.isExpanded(key.value))
const checked = computed(() => ctx.isChecked(key.value))
const partialChecked = computed(() => ctx.isPartialChecked(key.value))
const selected = computed(() => ctx.isSelected(key.value))
const checkboxMode = computed(() => ctx.props.selectionMode === 'checkbox')
const draggable = computed(() => ctx.isNodeDraggable(props.node))

const checkboxRef = ref<HTMLInputElement | null>(null)
watchEffect(() => {
  if (checkboxRef.value) checkboxRef.value.indeterminate = partialChecked.value && !checked.value
})

const nodeSlot = computed(() => {
  const type = props.node.type
  if (type && ctx.slots[type]) return ctx.slots[type]
  return ctx.slots.default ?? null
})

const slotScope = computed(() => ({
  node: props.node,
  expanded: expanded.value,
  selected: selected.value,
  checked: checked.value,
  partialChecked: partialChecked.value,
  level: props.level
}))

const iconComponent = computed(() => resolveFasIcon(props.node.icon))

function onKeydown(event: KeyboardEvent): void {
  ctx.keyboard.handleNodeKeydown(event, props.node, key.value)
}

function onFocus(): void {
  ctx.keyboard.onNodeFocus(key.value)
}

// ---------- 拖拽落点 ----------
const prevHovered = ref(false)
const nextHovered = ref(false)
const insideHovered = ref(false)

const droppableHere = computed(() => ctx.allowDropOn(props.node))
const prevDropActive = computed(() => prevHovered.value && droppableHere.value)
const nextDropActive = computed(() => nextHovered.value && droppableHere.value)
const insideDropActive = computed(() => insideHovered.value && ctx.isNodeDroppable(props.node))

function clearHover(): void {
  prevHovered.value = false
  nextHovered.value = false
  insideHovered.value = false
}

function onDragStart(event: DragEvent): void {
  ctx.onDragStart(event, props.node)
}

function onDragOver(event: DragEvent): void {
  if (!droppableHere.value) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const y = event.clientY - rect.top
  clearHover()
  if (y < rect.height * 0.25) prevHovered.value = true
  else if (y > rect.height * 0.75) nextHovered.value = true
  else if (ctx.isNodeDroppable(props.node)) insideHovered.value = true
  ctx.onNodeDragEnter(props.node)
}

function onDragLeave(): void {
  clearHover()
  ctx.onNodeDragLeave(props.node)
}

function onDrop(event: DragEvent): void {
  if (!droppableHere.value) return
  event.preventDefault()
  event.stopPropagation()
  const position: -1 | 0 | 1 = prevDropActive.value ? -1 : nextDropActive.value ? 1 : 0
  if (position === 0 && !ctx.isNodeDroppable(props.node)) {
    clearHover()
    return
  }
  ctx.commitDrop(event, props.node, position, props.index)
  clearHover()
}

function onDragEnd(): void {
  clearHover()
  ctx.onDragEnd()
}
</script>

<style scoped>
.g-tree__children { @apply m-0 p-0 list-none; }
.g-tree__node-content {
  @apply flex items-center rounded-md select-none;
  gap: var(--g-tree-density-gap, 6px);
  padding: var(--g-tree-density-py, 4px) var(--g-tree-density-px, 8px);
  min-height: var(--g-tree-density-min-height, 32px);
}
.g-tree__node-content--draggable { @apply cursor-grab; }
.g-tree__node-content--selected { @apply bg-blue-600 text-white; }
.g-tree__node-content--highlight.g-tree__node-content--selected { @apply bg-blue-50 text-blue-700; }
.g-tree__node-content--drop-inside { @apply ring-2 ring-blue-400 ring-inset; }
.g-tree__toggler {
  @apply inline-flex items-center justify-center rounded-full text-slate-500 shrink-0;
  @apply hover:bg-slate-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500;
  width: var(--g-tree-density-min-height, 24px);
  height: var(--g-tree-density-min-height, 24px);
}
.g-tree__node-content--selected > .g-tree__toggler { @apply text-white hover:bg-blue-500; }
.g-tree__node-content--highlight.g-tree__node-content--selected > .g-tree__toggler { @apply text-blue-700 hover:bg-blue-100; }
.g-tree__toggler--leaf { @apply inline-block; }
.g-tree__toggler-spinner { @apply animate-spin; }
.g-tree__checkbox { @apply w-4 h-4 accent-blue-600 cursor-pointer shrink-0; margin-left: 4px; }
.g-tree__node-body {
  @apply flex items-center min-w-0;
  gap: var(--g-tree-density-gap, 4px);
}
.g-tree__node-icon { @apply shrink-0 text-gray-500; }
.g-tree__node-content--selected .g-tree__node-icon { @apply text-white; }
.g-tree__node-content--highlight.g-tree__node-content--selected .g-tree__node-icon { @apply text-blue-600; }
.g-tree__node-label { @apply truncate; }
.g-tree__drop-point { @apply h-0.5 mx-1 my-0.5 rounded bg-blue-500; }
.g-tree__node:focus-visible { outline: none; }
.g-tree__node:focus-visible > .g-tree__node-content {
  outline: 2px solid rgb(37 99 235); outline-offset: -2px; border-radius: 4px;
}
</style>
