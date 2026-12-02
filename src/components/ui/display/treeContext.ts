/**
 * GTree 内部上下文与跨树拖拽共享状态（PrimeVue TreeDragDropService 同款单例）。
 */
import { reactive, type InjectionKey, type Ref, type Slots } from 'vue'
import type { TreeExpandedKeys, TreeNode, TreeSelectionKeys, TreeViewProps } from '../types'
import type { UseTreeKeyboard } from './composables/useTreeKeyboard'

export interface TreeContext {
  props: TreeViewProps
  slots: Slots
  keyboard: UseTreeKeyboard
  expandedKeys: Ref<TreeExpandedKeys>
  selectionKeys: Ref<TreeSelectionKeys>
  filterValue: Ref<string>
  filtering: Ref<boolean>
  isExpanded: (key: string) => boolean
  toggleNode: (event: Event, node: TreeNode, key: string) => void
  isChecked: (key: string) => boolean
  isPartialChecked: (key: string) => boolean
  isSelected: (key: string) => boolean
  onNodeClick: (event: MouseEvent, node: TreeNode, key: string) => void
  onCheckboxChange: (event: Event, node: TreeNode, key: string) => void
  isNodeDraggable: (node: TreeNode) => boolean
  isNodeDroppable: (node: TreeNode) => boolean
  allowDropOn: (node: TreeNode) => boolean
  onDragStart: (event: DragEvent, node: TreeNode) => void
  onDragEnd: () => void
  commitDrop: (event: DragEvent, dropNode: TreeNode, dropPosition: -1 | 0 | 1, index: number) => void
  onNodeDragEnter: (node: TreeNode) => void
  onNodeDragLeave: (node: TreeNode) => void
}

export const G_TREE_CONTEXT: InjectionKey<TreeContext> = Symbol('g-tree-context')

/** 模块级拖拽状态：支持跨 GTree 实例拖放 */
export const treeDragState = reactive<{ dragNode: TreeNode | null; dragNodeScope: string | string[] | null }>({
  dragNode: null,
  dragNodeScope: null
})

export function resetTreeDragState(): void {
  treeDragState.dragNode = null
  treeDragState.dragNodeScope = null
}
