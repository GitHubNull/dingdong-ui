/**
 * GTreeTable 行键盘导航：复用行 roving 语义，追加 ←/→ 折叠展开与父/子移动。
 */
import { type ComputedRef, type Ref } from 'vue'
import type { DataTableFilterMeta, TreeSelectionKeys, TreeTableProps } from '../../types'
import type { FlatTreeNode } from '../treeUtils'
import { rangeIndices } from './keyboardNavigation'
import { useRovingRowKeyboard } from './useRovingRowKeyboard'

export interface UseTreeTableKeyboardOptions {
  props: TreeTableProps
  flatNodes: ComputedRef<FlatTreeNode[]>
  first: Ref<number>
  rows: Ref<number>
  filters: Ref<DataTableFilterMeta>
  value: () => TreeTableProps['value']
  isExpanded: (key: string) => boolean
  toggleExpand: (flat: FlatTreeNode) => void
  toggleSelection: (flat: FlatTreeNode) => void
  applySelection: (keys: TreeSelectionKeys) => void
}

export function useTreeTableKeyboard(options: UseTreeTableKeyboardOptions) {
  const roving = useRovingRowKeyboard({
    count: () => options.flatNodes.value.length,
    disabled: () => options.props.keyboardNavigation === false,
    pageSize: () => (options.props.rows && options.props.rows > 0 ? options.props.rows : 10),
    resetKey: () => [options.first.value, options.rows.value, options.filters.value, options.value()],
    onToggle: index => {
      if (!options.props.selectionMode) return
      const flat = options.flatNodes.value[index]
      if (flat) options.toggleSelection(flat)
    },
    onRange: (from, to) => {
      if (options.props.selectionMode !== 'multiple') return
      const nodes = options.flatNodes.value
      const keys: TreeSelectionKeys = {}
      for (const index of rangeIndices(from, to)) {
        const flat = nodes[index]
        if (flat) keys[flat.key] = { checked: true, partialChecked: false }
      }
      options.applySelection(keys)
    },
    onKey: (event, index) => {
      const nodes = options.flatNodes.value
      const flat = nodes[index]
      if (!flat) return false
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        const hasChildren = (flat.node.children?.length ?? 0) > 0 || flat.node.leaf === false
        if (!hasChildren) return true
        if (!options.isExpanded(flat.key)) {
          options.toggleExpand(flat)
        } else {
          const next = nodes[index + 1]
          if (next && next.level > flat.level) roving.focusAt(index + 1)
        }
        return true
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        const expandable = (flat.node.children?.length ?? 0) > 0 || flat.node.leaf === false
        if (options.isExpanded(flat.key) && expandable) {
          options.toggleExpand(flat)
        } else if (flat.parentKey) {
          const parentIndex = nodes.findIndex(node => node.key === flat.parentKey)
          if (parentIndex >= 0) roving.focusAt(parentIndex)
        }
        return true
      }
      return false
    }
  })

  return roving
}

export type UseTreeTableKeyboard = ReturnType<typeof useTreeTableKeyboard>
