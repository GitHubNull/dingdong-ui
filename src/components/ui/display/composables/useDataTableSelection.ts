/**
 * GDataTable 行选择：行点击（metaKeySelection 语义）+ checkbox 列 + 全选。
 */
import { computed, ref, toRef } from 'vue'
import type { DataTableProps } from '../../types'
import { useTableRowSelection } from './useTableRowSelection'

export interface UseDataTableSelectionOptions {
  props: DataTableProps
  emit: (event: string, ...args: any[]) => void
}

export function useDataTableSelection(options: UseDataTableSelectionOptions) {
  const { props, emit } = options

  const toggleMode = ref<'single' | 'multiple'>()
  const selection = useTableRowSelection({
    selection: toRef(props, 'selection'),
    dataKey: toRef(props, 'dataKey'),
    selectionMode: computed(() => toggleMode.value ?? props.selectionMode),
    compareSelectionBy: toRef(props, 'compareSelectionBy'),
    onUpdate: value => {
      emit('update:selection', value)
      emit('selection-change', value)
    }
  })

  const enabled = computed(() => !!props.selectionMode)

  function emitRowEvent(name: 'row-select' | 'row-unselect', originalEvent: Event | undefined, row: any, index: number, type: 'row' | 'all' = 'row'): void {
    emit(name, { originalEvent, data: row, index, type })
  }

  /** 行点击选择（checkbox 列之外的整行点击） */
  function onRowClick(event: MouseEvent, row: any, index: number): void {
    if (!enabled.value || props.contextMenu) return
    toggleMode.value = props.selectionMode
    const meta = event.metaKey || event.ctrlKey
    const wasSelected = selection.isSelected(row)

    if (props.selectionMode === 'single') {
      selection.toggle(row, !wasSelected)
      emitRowEvent(wasSelected ? 'row-unselect' : 'row-select', event, row, index)
      return
    }

    // multiple
    if (props.metaKeySelection === false || meta) {
      selection.toggle(row)
      emitRowEvent(wasSelected ? 'row-unselect' : 'row-select', event, row, index)
    } else {
      const current = Array.isArray(selection.inner.value) ? (selection.inner.value as unknown[]) : []
      const soleSelected = wasSelected && current.length === 1
      selection.selectAll(soleSelected ? [] : [row])
      if (soleSelected) emitRowEvent('row-unselect', event, row, index)
      else emitRowEvent('row-select', event, row, index)
    }
  }

  /** checkbox 列勾选 */
  function onRowToggle(event: Event, row: any, index: number, mode = props.selectionMode): void {
    if (!mode) return
    toggleMode.value = mode
    const wasSelected = selection.isSelected(row)
    selection.toggle(row)
    emitRowEvent(wasSelected ? 'row-unselect' : 'row-select', event, row, index)
  }

  /** 表头全选 */
  function onSelectAllToggle(event: Event, visibleRows: any[]): void {
    const checked = (event.target as HTMLInputElement).checked
    if (checked) {
      selection.selectAll(visibleRows)
      emit('select-all-change', { originalEvent: event, checked: true })
      emit('update:selectAll', true)
    } else {
      selection.clearAll(visibleRows)
      emit('select-all-change', { originalEvent: event, checked: false })
      emit('update:selectAll', false)
    }
  }

  /** 父级 v-model:select-all 受控同步（幂等，不重复 emit） */
  function syncSelectAll(value: boolean | undefined, visibleRows: any[]): void {
    if (value === true) {
      if (!selection.allSelected(visibleRows)) selection.selectAll(visibleRows)
      return
    }
    if (value === false) {
      const current = selection.inner.value
      const hasAny = Array.isArray(current) ? current.length > 0 : current != null
      if (hasAny) selection.clearAll(visibleRows)
    }
  }

  return {
    inner: selection.inner,
    isSelected: selection.isSelected,
    allSelected: selection.allSelected,
    onRowClick,
    onRowToggle,
    onSelectAllToggle,
    syncSelectAll
  }
}
