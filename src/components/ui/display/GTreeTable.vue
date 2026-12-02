<template>
  <div :class="rootClasses">
    <div class="g-treetable__column-defs" aria-hidden="true">
      <slot />
    </div>

    <div v-if="$slots.header" class="g-treetable__header">
      <slot name="header" />
    </div>

    <TreeTablePaginator
      v-if="showTopPaginator"
      :first="first"
      :rows="rows"
      :total-records="totalRecordsComputed"
      :page-link-size="pageLinkSize"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :current-page-report-template="currentPageReportTemplate"
      :always-show="alwaysShowPaginator"
      @page="onPage"
    >
      <template v-if="$slots.paginatorcontainer" #paginatorcontainer="scope">
        <slot name="paginatorcontainer" v-bind="scope" />
      </template>
    </TreeTablePaginator>

    <div ref="scrollEl" class="g-treetable__scroll" :style="scrollStyle">
      <table
        class="g-treetable__table"
        :class="[tableClass as any, tableLayoutClasses]"
        :style="[tableStyle as any, resize.tableWidthStyle.value]"
        v-bind="tableProps"
      >
        <TreeTableHead />
        <tbody ref="tbodyEl" class="g-treetable__tbody">
          <TreeTableRow
            v-for="(flat, index) in flatNodes"
            :key="flat.key"
            :flat="flat"
            :focus-index="index"
          />
          <tr v-if="flatNodes.length === 0 && !loading" class="g-treetable__empty-row">
            <td :colspan="totalColspan">
              <slot name="empty">{{ t('ui.treeTable.empty') }}</slot>
            </td>
          </tr>
          <tr v-if="loading && loadingMode === 'icon'" class="g-treetable__loading-row" aria-busy="true">
            <td :colspan="totalColspan">
              <slot name="loading">
                <i v-if="loadingIcon" :class="loadingIcon" />
                <RiLoader4Line v-else class="g-treetable__loading-icon" size="20" />
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <TreeTablePaginator
      v-if="showBottomPaginator"
      :first="first"
      :rows="rows"
      :total-records="totalRecordsComputed"
      :page-link-size="pageLinkSize"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :current-page-report-template="currentPageReportTemplate"
      :always-show="alwaysShowPaginator"
      @page="onPage"
    >
      <template v-if="$slots.paginatorcontainer" #paginatorcontainer="scope">
        <slot name="paginatorcontainer" v-bind="scope" />
      </template>
    </TreeTablePaginator>

    <div v-if="$slots.footer" class="g-treetable__footer">
      <slot name="footer" />
    </div>

    <div v-if="loading && loadingMode !== 'icon'" class="g-treetable__loading-overlay" aria-busy="true">
      <slot name="loading">
        <i v-if="loadingIcon" :class="loadingIcon" />
        <RiLoader4Line v-else class="g-treetable__loading-icon" size="28" />
        <span class="sr-only">{{ t('ui.treeTable.loading') }}</span>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, provide, ref, useSlots, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiLoader4Line } from '@remixicon/vue'
import TreeTableHead from './TreeTableHead.vue'
import TreeTableRow from './TreeTableRow.vue'
import TreeTablePaginator from './TreeTablePaginator.vue'
import { G_COLUMN_REGISTRY, createColumnRegistry, visibleColumns } from './columnRegistry'
import { useDataTableResize } from './composables/useDataTableResize'
import { useTreeState } from './composables/useTreeState'
import { useTreeTableKeyboard } from './composables/useTreeTableKeyboard'
import { cloneFilters } from './dataTableFilter'
import { computeFrozenOffsets } from './dataTableRows'
import { resolveInitialSortState, toggleMultiSort, toggleSingleSort, type SortState } from './dataTableSort'
import { paginateSlice } from './listUtils'
import { G_TREE_TABLE_CONTEXT, type TreeTableContext } from './treeTableContext'
import { filterTreeTableNodes, sortTreeTableNodes } from './treeTableUtils'
import { isNodeChecked, isNodePartialChecked, toggleCheckState, walkVisible, type FlatTreeNode } from './treeUtils'
import type { DataTableFilterMeta, SortOrder, TreeSelectionKeys, TreeTableProps } from '../types'

const { t } = useI18n()
const slots = useSlots()

const props = withDefaults(defineProps<TreeTableProps>(), {
  value: undefined,
  dataKey: 'key',
  expandedKeys: undefined,
  selectionKeys: undefined,
  selectionMode: undefined,
  metaKeySelection: true,
  contextMenu: false,
  rows: 0,
  first: 0,
  totalRecords: undefined,
  paginator: false,
  paginatorPosition: 'bottom',
  alwaysShowPaginator: true,
  paginatorTemplate: undefined,
  pageLinkSize: 5,
  rowsPerPageOptions: undefined,
  currentPageReportTemplate: undefined,
  lazy: false,
  loading: false,
  loadingMode: 'mask',
  rowHover: false,
  autoLayout: false,
  sortField: null,
  sortOrder: null,
  defaultSortOrder: 1,
  multiSortMeta: undefined,
  sortMode: 'single',
  removableSort: false,
  filters: undefined,
  filterMode: 'lenient',
  filterLocale: undefined,
  resizableColumns: false,
  columnResizeMode: 'fit',
  indentation: 16,
  showGridlines: false,
  scrollable: false,
  scrollHeight: undefined,
  size: undefined,
  tableStyle: undefined,
  tableClass: undefined,
  tableProps: undefined,
  keyboardNavigation: true
})

const emit = defineEmits<{
  'update:expandedKeys': [keys: any]
  'update:selectionKeys': [keys: any]
  'update:filters': [filters: any]
  'update:sortField': [field: any]
  'update:sortOrder': [order: any]
  'update:multiSortMeta': [meta: any]
  'update:first': [first: number]
  'update:rows': [rows: number]
  'update:contextMenuSelection': [selection: any]
  'node-expand': [node: any]
  'node-collapse': [node: any]
  'node-select': [node: any]
  'node-unselect': [node: any]
  sort: [event: any]
  filter: [event: any]
  page: [event: any]
  'row-click': [event: any]
  'row-dblclick': [event: any]
  'row-contextmenu': [event: any]
  'column-resize-end': [event: any]
}>()

const emitAny = (event: string, ...args: any[]) => (emit as any)(event, ...args)

const registry = createColumnRegistry()
provide(G_COLUMN_REGISTRY, registry)

// ---------- 受控镜像 ----------
const first = ref(props.first ?? 0)
const rows = ref(props.rows ?? 0)
const sortState = ref<SortState>(resolveInitialSortState(props))
const filters = ref<DataTableFilterMeta>(cloneFilters(props.filters))

watch(() => props.first, value => {
  first.value = value ?? 0
})
watch(() => props.rows, value => {
  rows.value = value ?? 0
})
watch(
  () => props.filters,
  value => {
    filters.value = cloneFilters(value)
  },
  { deep: true }
)
watch(
  () => [props.sortField, props.sortOrder, props.multiSortMeta],
  () => {
    sortState.value = resolveInitialSortState(props)
  },
  { deep: true }
)

const treeState = useTreeState({
  expandedKeys: () => props.expandedKeys,
  selectionKeys: () => props.selectionKeys,
  onExpandedChange: keys => emit('update:expandedKeys', keys),
  onSelectionChange: keys => emit('update:selectionKeys', keys)
})

// ---------- 数据流水线：筛选 → 逐层排序 → 根层分页 → 展平 ----------
const filteredRoots = computed(() => {
  const source = props.value ?? []
  if (props.lazy) return source
  return filterTreeTableNodes(source, filters.value, {
    columns: bodyColumns.value.map(column => column.props),
    locale: props.filterLocale,
    mode: props.filterMode
  })
})

const sortedRoots = computed(() => {
  if (props.lazy) return filteredRoots.value
  return sortTreeTableNodes(filteredRoots.value, sortState.value, {
    sortMode: props.sortMode,
    locale: props.filterLocale
  })
})

const pagedRoots = computed(() => {
  if (props.lazy || !props.paginator) return sortedRoots.value
  return paginateSlice(sortedRoots.value, first.value, rows.value)
})

const totalRecordsComputed = computed(() =>
  props.lazy ? (props.totalRecords ?? (props.value ?? []).length) : sortedRoots.value.length
)

const flatNodes = computed(() => walkVisible(pagedRoots.value, treeState.expanded.value))

// ---------- 列模型 ----------
const bodyColumns = computed(() => {
  void registry.revision.value
  return visibleColumns(registry.instances.value)
})

const frozenOffsets = computed(() =>
  computeFrozenOffsets(bodyColumns.value, column => resize.columnWidths.value[columnKey(column.props, column.uid)])
)

const firstDataColumnUid = computed(() => {
  const first = bodyColumns.value.find(column => !column.props.selectionMode)
  return first?.uid ?? null
})

const totalColspan = computed(() => Math.max(1, bodyColumns.value.length))

const resize = useDataTableResize(props, emitAny, {
  getColumns: () => bodyColumns.value,
  keyOf: column => columnKey(column.props, column.uid)
})

// ---------- 交互 ----------
function onPage(event: { first: number; rows: number }): void {
  first.value = event.first
  rows.value = event.rows
  emit('update:first', event.first)
  emit('update:rows', event.rows)
  emit('page', event)
}

function onSort(originalEvent: Event, field: string | ((data: any) => any)): void {
  const removable = props.removableSort ?? false
  const change =
    props.sortMode === 'multiple'
      ? toggleMultiSort(sortState.value, field, removable, (props.defaultSortOrder as SortOrder) ?? 1)
      : toggleSingleSort(sortState.value, field, removable, (props.defaultSortOrder as SortOrder) ?? 1)
  sortState.value = { ...change }
  emit('update:sortField', change.sortField)
  emit('update:sortOrder', change.sortOrder)
  emit('update:multiSortMeta', change.multiSortMeta)
  emit('sort', { originalEvent, ...change })
}

function updateFilters(next: DataTableFilterMeta, originalEvent?: Event): void {
  filters.value = next
  emit('update:filters', next)
  emit('filter', { originalEvent, filters: next })
}

function isExpanded(key: string): boolean {
  return !!treeState.expanded.value[key]
}

function toggleExpand(flat: FlatTreeNode): void {
  const willExpand = !isExpanded(flat.key)
  treeState.toggleExpand(flat.key)
  if (willExpand) emit('node-expand', flat.node)
  else emit('node-collapse', flat.node)
}

function isSelected(key: string): boolean {
  return isNodeChecked(treeState.selection.value, key)
}

function isPartialSelected(key: string): boolean {
  return isNodePartialChecked(treeState.selection.value, key)
}

function emitSelectEvent(selected: boolean, node: any): void {
  if (selected) emit('node-select', node)
  else emit('node-unselect', node)
}

function setSingleSelection(flat: FlatTreeNode, selected: boolean): void {
  treeState.setSelection(selected ? { [flat.key]: { checked: true, partialChecked: false } } : {})
  emitSelectEvent(selected, flat.node)
}

function onRowClick(event: MouseEvent, flat: FlatTreeNode): void {
  emit('row-click', { originalEvent: event, node: flat.node })
  const mode = props.selectionMode
  if (!mode || props.contextMenu) return
  if (mode === 'checkbox') {
    const checked = !isSelected(flat.key)
    treeState.setSelection(toggleCheckState(treeState.selection.value, props.value, flat.key, checked))
    emitSelectEvent(checked, flat.node)
    return
  }
  if (mode === 'single') {
    setSingleSelection(flat, !isSelected(flat.key))
    return
  }
  // multiple
  const meta = event.metaKey || event.ctrlKey
  if (props.metaKeySelection === false || meta) {
    const selected = isSelected(flat.key)
    const next = { ...treeState.selection.value }
    if (selected) delete next[flat.key]
    else next[flat.key] = { checked: true, partialChecked: false }
    treeState.setSelection(next)
    emitSelectEvent(!selected, flat.node)
  } else {
    const onlyThis = isSelected(flat.key) && Object.keys(treeState.selection.value).length === 1
    if (onlyThis) {
      treeState.setSelection({})
      emit('node-unselect', flat.node)
    } else {
      treeState.setSelection({ [flat.key]: { checked: true, partialChecked: false } })
      emit('node-select', flat.node)
    }
  }
}

function onRowDblClick(event: MouseEvent, flat: FlatTreeNode): void {
  emit('row-dblclick', { originalEvent: event, node: flat.node })
}

function onRowContextMenu(event: MouseEvent, flat: FlatTreeNode): void {
  if (props.contextMenu) {
    event.preventDefault()
    emit('update:contextMenuSelection', flat.node)
  }
  emit('row-contextmenu', { originalEvent: event, node: flat.node })
}

function onCheckToggle(event: Event, flat: FlatTreeNode): void {
  const checked = (event.target as HTMLInputElement).checked
  if (props.selectionMode === 'checkbox') {
    treeState.setSelection(toggleCheckState(treeState.selection.value, props.value, flat.key, checked))
  } else {
    const next = { ...treeState.selection.value }
    if (checked) next[flat.key] = { checked: true, partialChecked: false }
    else delete next[flat.key]
    treeState.setSelection(next)
  }
  emitSelectEvent(checked, flat.node)
}

function toggleSelectionByKeyboard(flat: FlatTreeNode): void {
  const mode = props.selectionMode
  if (!mode) return
  if (mode === 'checkbox') {
    const checked = !isSelected(flat.key)
    treeState.setSelection(toggleCheckState(treeState.selection.value, props.value, flat.key, checked))
    emitSelectEvent(checked, flat.node)
    return
  }
  if (mode === 'single') {
    setSingleSelection(flat, !isSelected(flat.key))
    return
  }
  const selected = isSelected(flat.key)
  const next = { ...treeState.selection.value }
  if (selected) delete next[flat.key]
  else next[flat.key] = { checked: true, partialChecked: false }
  treeState.setSelection(next)
  emitSelectEvent(!selected, flat.node)
}

function applyKeyboardSelection(keys: TreeSelectionKeys): void {
  treeState.setSelection(keys)
}

const keyboard = useTreeTableKeyboard({
  props,
  flatNodes,
  first,
  rows,
  filters,
  value: () => props.value,
  isExpanded,
  toggleExpand,
  toggleSelection: toggleSelectionByKeyboard,
  applySelection: applyKeyboardSelection
})

const tbodyEl = ref<HTMLElement | null>(null)
watch(() => keyboard.focusTick.value, async () => {
  await nextTick()
  const index = keyboard.focusedIndex.value
  tbodyEl.value?.querySelector<HTMLElement>(`[data-g-row-index="${index}"]`)?.focus()
})

function columnKey(column: { columnKey?: string; field?: any }, uid: number): string {
  return column.columnKey ?? (typeof column.field === 'string' ? column.field : `col-${uid}`)
}

// ---------- 渲染辅助 ----------
const rootClasses = computed(() => [
  'g-treetable',
  {
    'g-treetable--gridlines': props.showGridlines,
    'g-treetable--hoverable': props.rowHover,
    [`g-treetable--${props.size}`]: !!props.size,
    'g-treetable--scrollable': props.scrollable,
    'g-treetable--flex': props.scrollable && props.scrollHeight === 'flex'
  }
])

const tableLayoutClasses = computed(() => [
  resize.tableLayoutClass.value,
  { 'g-treetable__table--auto': props.autoLayout }
])

const scrollStyle = computed(() => {
  if (!props.scrollable || !props.scrollHeight || props.scrollHeight === 'flex') return undefined
  return { maxHeight: props.scrollHeight, overflow: 'auto' }
})

const showTopPaginator = computed(() => props.paginator && (props.paginatorPosition === 'top' || props.paginatorPosition === 'both'))
const showBottomPaginator = computed(() => props.paginator && (props.paginatorPosition === 'bottom' || props.paginatorPosition === 'both'))

const scrollEl = ref<HTMLElement | null>(null)

const context: TreeTableContext = {
  props,
  slots,
  first,
  rows,
  sortState,
  filters,
  expanded: treeState.expanded,
  selection: treeState.selection,
  bodyColumns,
  frozenOffsets,
  firstDataColumnUid,
  flatNodes,
  totalColspan,
  totalRecordsComputed,
  resize,
  onPage,
  onSort,
  updateFilters,
  isExpanded,
  toggleExpand,
  isSelected,
  isPartialSelected,
  onRowClick,
  onRowDblClick,
  onRowContextMenu,
  onCheckToggle,
  keyboard,
  emitEvent: emitAny,
  columnKey
}
provide(G_TREE_TABLE_CONTEXT, context)
</script>

<style scoped src="./GTreeTable.styles.css"></style>
