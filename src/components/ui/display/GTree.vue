<template>
  <div :class="rootClasses" :aria-label="ariaLabel" :aria-labelledby="ariaLabelledby">
    <div v-if="filter" class="g-tree__filter-container">
      <input
        v-model="filterValue"
        type="text"
        class="g-tree__filter-input"
        :placeholder="filterPlaceholder ?? t('ui.search.placeholder')"
        :aria-label="filterPlaceholder ?? t('ui.search.placeholder')"
        @input="onFilterInput"
      />
    </div>
    <div class="g-tree__content" :style="scrollStyle">
      <ul v-if="displayNodes.length > 0" class="g-tree__root" role="tree">
        <GTreeNode
          v-for="(node, index) in displayNodes"
          :key="nodeKey(node, [index])"
          :node="node"
          :index-path="[index]"
          :level="0"
          :index="index"
        />
      </ul>
      <div v-else class="g-tree__empty">
        <slot name="empty">{{ t('ui.tree.empty') }}</slot>
      </div>
    </div>
    <div v-if="loading && loadingMode === 'mask'" class="g-tree__loading-mask" aria-busy="true">
      <i v-if="loadingIcon" class="g-tree__loading-icon" :class="loadingIcon" />
      <RiLoader4Line v-else class="g-tree__loading-icon" size="24" />
      <span class="sr-only">{{ t('ui.tree.loading') }}</span>
    </div>
    <div v-else-if="loading && loadingMode === 'icon'" class="g-tree__loading-indicator" aria-busy="true">
      <i v-if="loadingIcon" class="g-tree__loading-icon" :class="loadingIcon" />
      <RiLoader4Line v-else class="g-tree__loading-icon" size="24" />
      <span class="sr-only">{{ t('ui.tree.loading') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref, toRef, useSlots } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiLoader4Line } from '@remixicon/vue'
import GTreeNode from './GTreeNode.vue'
import { G_TREE_CONTEXT, resetTreeDragState, treeDragState, type TreeContext } from './treeContext'
import { useTreeState } from './composables/useTreeState'
import { canDropNode, filterTree, hasCommonScope, moveNode, nodeKey, toggleCheckState, toggleExpanded, type DropPosition } from './treeUtils'
import type { TreeNode, TreeNodeDropEvent, TreeSelectionKeys, TreeViewProps } from '../types'

const { t } = useI18n()
const slots = useSlots()

const props = withDefaults(defineProps<TreeViewProps>(), {
  value: () => [],
  expandedKeys: undefined,
  selectionKeys: undefined,
  selectionMode: undefined,
  metaKeySelection: false,
  loading: false,
  loadingIcon: undefined,
  loadingMode: 'mask',
  filter: false,
  filterBy: 'label',
  filterMode: 'lenient',
  filterPlaceholder: undefined,
  filterLocale: undefined,
  highlightOnSelect: false,
  scrollHeight: undefined,
  draggableNodes: false,
  droppableNodes: false,
  draggableScope: undefined,
  droppableScope: undefined,
  validateDrop: false,
  ariaLabel: undefined,
  ariaLabelledby: undefined
})

const emit = defineEmits<{
  'update:expandedKeys': [keys: any]
  'update:selectionKeys': [keys: any]
  'update:value': [nodes: TreeNode[]]
  'node-expand': [node: TreeNode]
  'node-collapse': [node: TreeNode]
  'node-select': [node: TreeNode]
  'node-unselect': [node: TreeNode]
  'node-click': [event: { originalEvent: Event; node: TreeNode }]
  filter: [event: { originalEvent?: Event; filter: string }]
  'node-drop': [event: TreeNodeDropEvent]
  'node-dragenter': [node: TreeNode]
  'node-dragleave': [node: TreeNode]
}>()

const filterValue = ref('')

const treeState = useTreeState({
  expandedKeys: toRef(props, 'expandedKeys'),
  selectionKeys: toRef(props, 'selectionKeys'),
  onExpandedChange: keys => emit('update:expandedKeys', keys),
  onSelectionChange: keys => emit('update:selectionKeys', keys)
})

const filtering = computed(() => props.filter && filterValue.value.trim().length > 0)

const displayNodes = computed<TreeNode[]>(() => {
  if (!filtering.value) return props.value ?? []
  return filterTree(props.value, filterValue.value.trim(), props.filterBy, props.filterMode, props.filterLocale)
})

const rootClasses = computed(() => [
  'g-tree',
  {
    'g-tree--loading': props.loading,
    'g-tree--highlight': props.highlightOnSelect
  }
])

const scrollStyle = computed(() => {
  if (!props.scrollHeight) return undefined
  if (props.scrollHeight === 'flex') return { flex: '1 1 auto', overflow: 'auto' }
  return { maxHeight: props.scrollHeight, overflow: 'auto' }
})

function isExpanded(key: string): boolean {
  if (filtering.value) return true
  return !!treeState.expanded.value[key]
}

function toggleNode(event: Event, node: TreeNode, key: string): void {
  treeState.expanded.value = toggleExpanded(treeState.expanded.value, key)
  emit('update:expandedKeys', treeState.expanded.value)
  if (treeState.expanded.value[key]) emit('node-expand', node)
  else emit('node-collapse', node)
}

function isChecked(key: string): boolean {
  return !!treeState.selection.value[key]?.checked
}

function isPartialChecked(key: string): boolean {
  return !!treeState.selection.value[key]?.partialChecked
}

function isSelected(key: string): boolean {
  return props.selectionMode === 'checkbox' ? isChecked(key) : !!treeState.selection.value[key]?.checked
}

function onNodeClick(event: MouseEvent, node: TreeNode, key: string): void {
  emit('node-click', { originalEvent: event, node })
  if (props.selectionMode == null || node.selectable === false) return

  if (props.selectionMode === 'checkbox') {
    if (node.selectable !== false) toggleCheckboxNode(node, key)
    return
  }

  const meta = event.metaKey || event.ctrlKey
  const selected = isSelected(key)
  let next: TreeSelectionKeys

  if (props.metaKeySelection) {
    if (selected && meta) {
      next = { ...treeState.selection.value }
      delete next[key]
      treeState.setSelection(next)
      emit('node-unselect', node)
      return
    }
    next = props.selectionMode === 'single' || !meta ? {} : { ...treeState.selection.value }
    next[key] = { checked: true, partialChecked: false }
    treeState.setSelection(next)
    emit('node-select', node)
  } else {
    next = { ...treeState.selection.value }
    if (props.selectionMode === 'single') {
      next = selected ? {} : { [key]: { checked: true, partialChecked: false } }
    } else if (selected) {
      delete next[key]
    } else {
      next[key] = { checked: true, partialChecked: false }
    }
    treeState.setSelection(next)
    if (selected) emit('node-unselect', node)
    else emit('node-select', node)
  }
}

function toggleCheckboxNode(node: TreeNode, key: string): void {
  const checked = !isChecked(key)
  const next = toggleCheckState(treeState.selection.value, props.value, key, checked)
  treeState.setSelection(next)
  if (checked) emit('node-select', node)
  else emit('node-unselect', node)
}

function onCheckboxChange(_event: Event, node: TreeNode, key: string): void {
  toggleCheckboxNode(node, key)
}

function onFilterInput(event: Event): void {
  emit('filter', { originalEvent: event, filter: filterValue.value })
}

// ---------- 拖拽 ----------
function isNodeDraggable(node: TreeNode): boolean {
  return !!props.draggableNodes && node.draggable !== false
}

function allowDropOn(node: TreeNode): boolean {
  const dragNode = treeDragState.dragNode
  if (!dragNode) return false
  if (!canDropNode(dragNode, node, 'inside')) return false
  return hasCommonScope(treeDragState.dragNodeScope, node.scope ?? props.droppableScope ?? null)
}

function isNodeDroppable(node: TreeNode): boolean {
  return !!props.droppableNodes && node.droppable !== false && allowDropOn(node)
}

function onDragStart(event: DragEvent, node: TreeNode): void {
  treeDragState.dragNode = node
  treeDragState.dragNodeScope = node.scope ?? props.draggableScope ?? null
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'all'
}

function onDragEnd(): void {
  resetTreeDragState()
}

function positionName(dropPosition: -1 | 0 | 1): DropPosition {
  return dropPosition === -1 ? 'before' : dropPosition === 1 ? 'after' : 'inside'
}

function commitDrop(event: DragEvent, dropNode: TreeNode, dropPosition: -1 | 0 | 1, index: number): void {
  const dragNode = treeDragState.dragNode
  if (!dragNode) return
  const position = positionName(dropPosition)
  const apply = (): TreeNode[] => moveNode(props.value ?? [], dragNode, dropNode, position)

  if (props.validateDrop) {
    emit('node-drop', {
      originalEvent: event,
      value: props.value,
      dragNode,
      dropNode,
      dropPosition,
      index,
      accept: () => {
        const next = apply()
        emit('update:value', next)
        emit('node-drop', { originalEvent: event, value: next, dragNode, dropNode, dropPosition, index })
      }
    })
  } else {
    const next = apply()
    emit('update:value', next)
    emit('node-drop', { originalEvent: event, value: next, dragNode, dropNode, dropPosition, index })
  }
  resetTreeDragState()
}

function onNodeDragEnter(node: TreeNode): void {
  emit('node-dragenter', node)
}

function onNodeDragLeave(node: TreeNode): void {
  emit('node-dragleave', node)
}

const context: TreeContext = {
  props,
  slots,
  expandedKeys: treeState.expanded,
  selectionKeys: treeState.selection,
  filterValue,
  filtering,
  isExpanded,
  toggleNode,
  isChecked,
  isPartialChecked,
  isSelected,
  onNodeClick,
  onCheckboxChange,
  isNodeDraggable,
  isNodeDroppable,
  allowDropOn,
  onDragStart,
  onDragEnd,
  commitDrop,
  onNodeDragEnter,
  onNodeDragLeave
}
provide(G_TREE_CONTEXT, context)
</script>

<style scoped src="./GTree.styles.css"></style>
