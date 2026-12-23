/**
 * GDataTable 整列选中：columnSelectable 开启后维护选中列 key 集合。
 * 未配置排序（sortable）的列：左键点列头选整列；配置排序后左键归排序，
 * 整列选中只能走右键（column-contextmenu 自定义菜单或 columnSelectOnContextMenu 直接选中）。
 */
import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'
import type { DataTableProps } from '../../types'
import type { GColumnInstance } from '../columnRegistry'

/** 可作为整列选中对象的列（排除选择/展开/行拖拽/行编辑等特殊列） */
export function isSelectableColumn(column: GColumnInstance): boolean {
  return (
    !column.props.selectionMode &&
    !column.props.expander &&
    !column.props.rowReorder &&
    !column.props.rowEditor
  )
}

export interface UseDataTableColumnSelectionOptions {
  props: DataTableProps
  bodyColumns: ComputedRef<GColumnInstance[]>
  columnKeyOf: (column: GColumnInstance) => string
  emit: (event: string, ...args: any[]) => void
}

export interface UseDataTableColumnSelection {
  selectedKeys: Ref<string[]>
  selectedColumns: ComputedRef<GColumnInstance[]>
  hasSelection: ComputedRef<boolean>
  /** 选中列块拖拽可用：columnSelectable + reorderableColumns + 至少一列选中 */
  dragArmed: ComputedRef<boolean>
  isColumnSelected: (column: GColumnInstance) => boolean
  selectable: (column: GColumnInstance) => boolean
  select: (key: string, options?: { additive?: boolean }) => void
  selectByColumn: (column: GColumnInstance, options?: { additive?: boolean }) => void
  clear: () => void
  handleHeaderClick: (event: MouseEvent, column: GColumnInstance) => boolean
  handleContextMenu: (event: MouseEvent, column: GColumnInstance) => boolean
}

function sameKeys(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((key, index) => key === b[index])
}

export function useDataTableColumnSelection(options: UseDataTableColumnSelectionOptions): UseDataTableColumnSelection {
  const { props, bodyColumns, columnKeyOf, emit } = options

  const selectedKeys = ref<string[]>(Array.isArray(props.columnSelection) ? [...props.columnSelection] : [])
  watch(
    () => props.columnSelection,
    value => {
      selectedKeys.value = Array.isArray(value) ? [...value] : []
    },
    { deep: true }
  )

  const selectableColumns = computed(() => bodyColumns.value.filter(isSelectableColumn))
  const selectedColumns = computed(() =>
    selectableColumns.value.filter(column => selectedKeys.value.includes(columnKeyOf(column)))
  )
  const hasSelection = computed(() => selectedColumns.value.length > 0)
  const dragArmed = computed(() => !!props.columnSelectable && !!props.reorderableColumns && hasSelection.value)

  function update(keys: string[]): void {
    if (sameKeys(keys, selectedKeys.value)) return
    selectedKeys.value = keys
    emit('update:columnSelection', keys)
    emit('column-selection-change', keys)
  }

  function selectable(column: GColumnInstance): boolean {
    return isSelectableColumn(column)
  }

  function isColumnSelected(column: GColumnInstance): boolean {
    return isSelectableColumn(column) && selectedKeys.value.includes(columnKeyOf(column))
  }

  function select(key: string, selectOptions: { additive?: boolean } = {}): void {
    if (!props.columnSelectable) return
    if (!selectableColumns.value.some(column => columnKeyOf(column) === key)) return
    if (selectOptions.additive) {
      const next = selectedKeys.value.includes(key)
        ? selectedKeys.value.filter(item => item !== key)
        : [...selectedKeys.value, key]
      update(next)
      return
    }
    update([key])
  }

  function selectByColumn(column: GColumnInstance, selectOptions: { additive?: boolean } = {}): void {
    if (!isSelectableColumn(column)) return
    select(columnKeyOf(column), selectOptions)
  }

  function clear(): void {
    if (selectedKeys.value.length > 0) update([])
  }

  /** 列头左键：未配置排序的列直接选整列（单选，替换）；配置排序的列由调用方先走排序 */
  function handleHeaderClick(_event: MouseEvent, column: GColumnInstance): boolean {
    if (!props.columnSelectable || !isSelectableColumn(column)) return false
    selectByColumn(column, { additive: false })
    return true
  }

  /** 右键表头/表体单元格：派发 column-contextmenu；columnSelectOnContextMenu 时直接选列（Ctrl/Meta 多选切换） */
  function handleContextMenu(event: MouseEvent, column: GColumnInstance): boolean {
    if (!props.columnSelectable || !isSelectableColumn(column)) return false
    const key = columnKeyOf(column)
    emit('column-contextmenu', { originalEvent: event, column: column.props, columnKey: key })
    if (!props.columnSelectOnContextMenu) return false
    event.preventDefault()
    select(key, { additive: event.ctrlKey || event.metaKey })
    return true
  }

  return {
    selectedKeys,
    selectedColumns,
    hasSelection,
    dragArmed,
    isColumnSelected,
    selectable,
    select,
    selectByColumn,
    clear,
    handleHeaderClick,
    handleContextMenu
  }
}
