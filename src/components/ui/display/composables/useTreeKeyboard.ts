/**
 * GTree 节点键盘导航：按节点 key 聚焦，↑/↓ 可见节点移动，←/→ 折叠展开或父/子移动，
 * Space/Enter 选择（不触发 node-click）。
 */
import { computed, ref, watch } from 'vue'
import type { TreeNode, TreeViewProps } from '../../types'
import type { FlatTreeNode } from '../treeUtils'
import { clampIndex, isInteractiveTarget } from './keyboardNavigation'

export interface UseTreeKeyboardOptions {
  props: TreeViewProps
  visibleNodes: () => FlatTreeNode[]
  isExpanded: (key: string) => boolean
  setExpanded: (node: TreeNode, key: string, expanded: boolean) => void
  toggleSelection: (node: TreeNode, key: string) => void
}

export function useTreeKeyboard(options: UseTreeKeyboardOptions) {
  const focusedKey = ref<string | null>(null)
  const focusTick = ref(0)

  const enabled = computed(() => options.props.keyboardNavigation !== false)

  const currentKey = computed<string | null>(() => {
    const nodes = options.visibleNodes()
    if (nodes.length === 0) return null
    if (focusedKey.value && nodes.some(node => node.key === focusedKey.value)) return focusedKey.value
    return nodes[0].key
  })

  function tabindexForKey(key: string): 0 | -1 | undefined {
    if (!enabled.value) return undefined
    return currentKey.value === key ? 0 : -1
  }

  function focusIndex(index: number): void {
    const nodes = options.visibleNodes()
    const target = nodes[clampIndex(index, nodes.length)]
    if (!target || target.key === currentKey.value) return
    focusedKey.value = target.key
    focusTick.value += 1
  }

  function focusKey(key: string): void {
    const nodes = options.visibleNodes()
    if (!nodes.some(node => node.key === key)) return
    if (key === currentKey.value) return
    focusedKey.value = key
    focusTick.value += 1
  }

  function onNodeFocus(key: string): void {
    if (!enabled.value) return
    focusedKey.value = key
  }

  function handleNodeKeydown(event: KeyboardEvent, node: TreeNode, key: string): void {
    if (!enabled.value) return
    // 仅处理树节点自身（子节点/交互元素的按键会冒泡到父节点）
    if (event.target !== event.currentTarget) return
    if (isInteractiveTarget(event.target)) return

    const nodes = options.visibleNodes()
    const index = nodes.findIndex(item => item.key === key)
    if (index < 0) return

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusIndex(index + 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        focusIndex(index - 1)
        break
      case 'Home':
        event.preventDefault()
        focusIndex(0)
        break
      case 'End':
        event.preventDefault()
        focusIndex(nodes.length - 1)
        break
      case 'ArrowRight': {
        event.preventDefault()
        const hasChildren = (node.children?.length ?? 0) > 0
        if (!hasChildren && node.leaf !== false) break
        if (!options.isExpanded(key)) {
          options.setExpanded(node, key, true)
        } else {
          const next = nodes[index + 1]
          if (next && next.level > nodes[index].level) focusIndex(index + 1)
        }
        break
      }
      case 'ArrowLeft': {
        event.preventDefault()
        const expandable = (node.children?.length ?? 0) > 0 || node.leaf === false
        if (options.isExpanded(key) && expandable) {
          options.setExpanded(node, key, false)
        } else {
          const parentKey = nodes[index]?.parentKey
          if (parentKey) focusKey(parentKey)
        }
        break
      }
      case ' ':
      case 'Enter':
        event.preventDefault()
        options.toggleSelection(node, key)
        break
      default:
        break
    }
  }

  // 过滤/异步加载后焦点节点不可见时回落到首节点（不抢 DOM 焦点）
  watch(
    () => options.visibleNodes().map(item => item.key).join('\u0001'),
    () => {
      const nodes = options.visibleNodes()
      if (nodes.length === 0) {
        focusedKey.value = null
        return
      }
      if (!focusedKey.value || !nodes.some(node => node.key === focusedKey.value)) {
        focusedKey.value = nodes[0].key
      }
    }
  )

  return {
    focusedKey,
    focusTick,
    currentKey,
    tabindexForKey,
    onNodeFocus,
    handleNodeKeydown
  }
}

export type UseTreeKeyboard = ReturnType<typeof useTreeKeyboard>
