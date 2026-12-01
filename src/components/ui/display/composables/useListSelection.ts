/**
 * OrderList / PickList 通用列表选中：维护选中项数组（按 dataKey 判等）。
 * metaKeySelection=true：Ctrl/Meta 增删、Shift 范围、单击单选；
 * metaKeySelection=false：单击逐项切换。
 */
import { computed, ref, toValue, type MaybeRefOrGetter, type Ref } from 'vue'
import { selectionKey } from '../listUtils'

export interface UseListSelectionOptions {
  dataKey?: MaybeRefOrGetter<string | ((data: any) => any) | undefined>
  metaKeySelection?: MaybeRefOrGetter<boolean>
}

export function useListSelection(options: UseListSelectionOptions = {}) {
  const selected = ref<unknown[]>([]) as Ref<unknown[]>
  const dataKey = computed(() => toValue(options.dataKey))
  let anchorKey: any = null

  const isSelected = (item: unknown): boolean => {
    const key = selectionKey(item, dataKey.value)
    return selected.value.some(entry => selectionKey(entry, dataKey.value) === key)
  }

  const toggle = (item: unknown, event?: MouseEvent, list?: unknown[]): void => {
    const key = selectionKey(item, dataKey.value)
    const index = selected.value.findIndex(entry => selectionKey(entry, dataKey.value) === key)
    const meta = event ? event.metaKey || event.ctrlKey : false
    const shift = event?.shiftKey ?? false

    if (!toValue(options.metaKeySelection ?? false)) {
      if (index >= 0) selected.value.splice(index, 1)
      else selected.value = [...selected.value, item]
      anchorKey = key
      return
    }

    if (shift && list && anchorKey != null) {
      const anchorIndex = list.findIndex(entry => selectionKey(entry, dataKey.value) === anchorKey)
      const currentIndex = list.findIndex(entry => selectionKey(entry, dataKey.value) === key)
      if (anchorIndex >= 0 && currentIndex >= 0) {
        const [from, to] = anchorIndex <= currentIndex ? [anchorIndex, currentIndex] : [currentIndex, anchorIndex]
        const range = list.slice(from, to + 1)
        const merged = [...selected.value]
        for (const entry of range) {
          const entryKey = selectionKey(entry, dataKey.value)
          if (!merged.some(existing => selectionKey(existing, dataKey.value) === entryKey)) merged.push(entry)
        }
        selected.value = merged
        return
      }
    }
    if (meta) {
      if (index >= 0) selected.value.splice(index, 1)
      else selected.value = [...selected.value, item]
    } else {
      selected.value = index >= 0 && selected.value.length === 1 ? [] : [item]
    }
    anchorKey = key
  }

  const clear = (): void => {
    selected.value = []
    anchorKey = null
  }

  const set = (items: unknown[]): void => {
    selected.value = [...items]
  }

  return { selected, isSelected, toggle, clear, set }
}
