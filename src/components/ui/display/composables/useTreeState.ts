/**
 * Tree / TreeTable 受控状态：expandedKeys 与 selectionKeys 的镜像同步与变更事件。
 */
import { ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'
import type { TreeExpandedKeys, TreeSelectionKeys } from '../../types'

export interface UseTreeStateOptions {
  expandedKeys: MaybeRefOrGetter<TreeExpandedKeys | undefined>
  selectionKeys: MaybeRefOrGetter<TreeSelectionKeys | undefined>
  onExpandedChange: (keys: TreeExpandedKeys) => void
  onSelectionChange: (keys: TreeSelectionKeys) => void
}

export function useTreeState(options: UseTreeStateOptions) {
  const expanded = ref<TreeExpandedKeys>({}) as Ref<TreeExpandedKeys>
  const selection = ref<TreeSelectionKeys>({}) as Ref<TreeSelectionKeys>

  watch(
    () => toValue(options.expandedKeys),
    value => {
      expanded.value = { ...(value ?? {}) }
    },
    { immediate: true, deep: true }
  )

  watch(
    () => toValue(options.selectionKeys),
    value => {
      selection.value = { ...(value ?? {}) }
    },
    { immediate: true, deep: true }
  )

  const toggleExpand = (key: string): void => {
    const next = { ...expanded.value }
    if (next[key]) {
      delete next[key]
    } else {
      next[key] = true
    }
    expanded.value = next
    options.onExpandedChange(next)
  }

  const setSelection = (keys: TreeSelectionKeys): void => {
    selection.value = { ...keys }
    options.onSelectionChange({ ...keys })
  }

  const expandAll = (keys: string[]): void => {
    const next: TreeExpandedKeys = {}
    keys.forEach(key => {
      next[key] = true
    })
    expanded.value = next
    options.onExpandedChange(next)
  }

  const collapseAll = (): void => {
    expanded.value = {}
    options.onExpandedChange({})
  }

  return { expanded, selection, toggleExpand, setSelection, expandAll, collapseAll }
}
