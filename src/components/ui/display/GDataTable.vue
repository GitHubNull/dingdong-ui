<template>
  <div :class="rootClasses" :style="[density.densityStyle.value, dragCursorStyle]">
    <!-- 列定义（renderless） -->
    <div class="g-datatable__column-defs" aria-hidden="true">
      <slot />
    </div>

    <div v-if="$slots.header" class="g-datatable__header">
      <slot name="header" />
    </div>

    <GPaginator
      v-if="showTopPaginator"
      :first="state.first.value"
      :rows="state.rows.value"
      :total-records="totalRecordsComputed"
      :page-link-size="pageLinkSize"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :current-page-report-template="currentPageReportTemplate"
      :always-show="alwaysShowPaginator"
      @page="state.onPage"
    />

    <div ref="scrollEl" class="g-datatable__scroll" :style="scrollStyle">
      <table
        class="g-datatable__table"
        :class="[tableClass as any, resize.tableLayoutClass.value]"
        :style="[tableStyle as any, resize.tableWidthStyle.value]"
        v-bind="tableProps"
      >
        <DataTableHead v-if="showHeaders" />
        <DataTableBody ref="bodyRef" />
        <DataTableFooter />
      </table>
    </div>

    <GPaginator
      v-if="showBottomPaginator"
      :first="state.first.value"
      :rows="state.rows.value"
      :total-records="totalRecordsComputed"
      :page-link-size="pageLinkSize"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :current-page-report-template="currentPageReportTemplate"
      :always-show="alwaysShowPaginator"
      @page="state.onPage"
    />

    <div v-if="$slots.footer" class="g-datatable__footer">
      <slot name="footer" />
    </div>

    <div v-if="loading" class="g-datatable__loading-overlay" aria-busy="true">
      <slot name="loading">
        <i v-if="loadingIcon" class="g-datatable__loading-icon" :class="loadingIcon" />
        <DdLoader v-else class="g-datatable__loading-icon" size="28" />
        <span class="sr-only">{{ t('ui.dataTable.loading') }}</span>
      </slot>
    </div>

    <template v-if="reorder.rowIndicator.value">
      <span
        class="g-datatable__row-reorder-indicator"
        :style="{ left: `${reorder.rowIndicator.value.left}px`, top: `${reorder.rowIndicator.value.top}px`, width: `${reorder.rowIndicator.value.width}px` }"
        aria-hidden="true"
      >
        <DdArrowRight size="14" class="g-datatable__row-reorder-indicator-left" />
        <DdArrowLeft size="14" class="g-datatable__row-reorder-indicator-right" />
      </span>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref, useSlots, watch } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import { useI18n } from 'vue-i18n'
import { DdArrowLeft, DdArrowRight, DdLoader } from '../icon/ddCompatIcons'
import GPaginator from '../navigation/GPaginator.vue'
import DataTableBody from './DataTableBody.vue'
import DataTableFooter from './DataTableFooter.vue'
import DataTableHead from './DataTableHead.vue'
import { G_DATA_TABLE_CONTEXT, type DataTableContext, type HeaderRowModel } from './dataTableContext'
import { G_COLUMN_REGISTRY, createColumnRegistry, groupRows, rowCells, visibleColumns } from './columnRegistry'
import { useDataTableEditing } from './composables/useDataTableEditing'
import { useDataTableReorder } from './composables/useDataTableReorder'
import { useDataTableColumnSelection } from './composables/useDataTableColumnSelection'
import { useDataTableResize } from './composables/useDataTableResize'
import { useDataTableKeyboard } from './composables/useDataTableKeyboard'
import { useDataTableSelection } from './composables/useDataTableSelection'
import { useDataTableState } from './composables/useDataTableState'
import { useDataTableStateStore } from './composables/useDataTableStateStore'
import { applyFilters } from './dataTableFilter'
import { downloadCsvText, toCSV } from './dataTableExport'
import { buildFlatRows, computeFrozenOffsets } from './dataTableRows'
import { applySort } from './dataTableSort'
import { deepEquals, getItemKey, paginateSlice } from './listUtils'
import type { ColumnProps, DataTableProps } from '../types'

const { t } = useI18n()
const slots = useSlots()

const props = withDefaults(defineProps<DataTableProps>(), {
  value: null,
  dataKey: undefined,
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
  sortField: null,
  sortOrder: null,
  nullSortOrder: 1,
  defaultSortOrder: 1,
  multiSortMeta: undefined,
  sortMode: 'single',
  removableSort: false,
  filters: undefined,
  filterDisplay: undefined,
  globalFilterFields: undefined,
  filterLocale: undefined,
  resizableColumns: false,
  columnResizeMode: 'fit',
  reorderableColumns: false,
  rowReorderSelection: false,
  columnSelectable: false,
  columnSelection: undefined,
  columnSelectOnContextMenu: false,
  dragCursor: 'move',
  selection: undefined,
  selectionMode: undefined,
  compareSelectionBy: 'deepEquals',
  metaKeySelection: true,
  contextMenu: false,
  selectAll: undefined,
  rowHover: false,
  expandedRows: undefined,
  rowGroupMode: undefined,
  groupRowsBy: undefined,
  expandableRowGroups: false,
  expandedRowGroups: undefined,
  editMode: undefined,
  editingRows: undefined,
  emptyMessage: undefined,
  scrollable: false,
  scrollHeight: undefined,
  frozenValue: undefined,
  showHeaders: true,
  showGridlines: false,
  stripedRows: false,
  highlightOnSelect: true,
  size: undefined,
  tableStyle: undefined,
  tableClass: undefined,
  tableProps: undefined,
  filterInputProps: undefined,
  keyboardNavigation: true
})

const emit = defineEmits<{
  'update:first': [first: number]
  'update:rows': [rows: number]
  page: [event: any]
  'update:sortField': [field: any]
  'update:sortOrder': [order: any]
  'update:multiSortMeta': [meta: any]
  sort: [event: any]
  'update:filters': [filters: any]
  filter: [event: any]
  'update:selection': [selection: any]
  'selection-change': [selection: any]
  'row-select': [event: any]
  'row-unselect': [event: any]
  'select-all-change': [event: any]
  'update:selectAll': [value: any]
  'row-click': [event: any]
  'row-dblclick': [event: any]
  'row-contextmenu': [event: any]
  'update:expandedRows': [rows: any]
  'row-expand': [event: any]
  'row-collapse': [event: any]
  'update:expandedRowGroups': [groups: any]
  'rowgroup-expand': [event: any]
  'rowgroup-collapse': [event: any]
  'update:contextMenuSelection': [selection: any]
  'update:editingRows': [rows: any]
  'cell-edit-init': [event: any]
  'cell-edit-complete': [event: any]
  'cell-edit-cancel': [event: any]
  'row-edit-init': [event: any]
  'row-edit-save': [event: any]
  'row-edit-cancel': [event: any]
  'column-resize-end': [event: any]
  'column-reorder': [event: any]
  'row-reorder': [event: any]
  'update:columnSelection': [keys: string[]]
  'column-selection-change': [keys: string[]]
  'column-contextmenu': [event: any]
  'state-save': [event: any]
  'state-restore': [event: any]
  'lazy-load': [event: any]
}>()

const density = useDensity(() => props.density, 'container', 'g-data-table')
const emitAny = (event: string, ...args: any[]) => (emit as any)(event, ...args)
const dragCursorStyle = computed(() => ({ '--g-datatable-drag-cursor': props.dragCursor || 'move' }))

// GColumn/GColumnGroup/GRow 通过该 key 注册；列定义在模板中位于表格之前，
// 注册（子组件 setup）先于表头/表体的首次渲染完成，无需首帧门控。
const registry = createColumnRegistry()
provide(G_COLUMN_REGISTRY, registry)

const state = useDataTableState(props, emitAny)
const selectionApi = useDataTableSelection({ props, emit: emitAny })
const editing = useDataTableEditing(props, emitAny)
const bodyColumns = computed(() => {
  void registry.revision.value
  return visibleColumns(registry.instances.value)
})
const resize = useDataTableResize(props, emitAny, {
  getColumns: () => bodyColumns.value,
  keyOf: column => columnKey(column.props as ColumnProps, column.uid)
})
const columnSelection = useDataTableColumnSelection({
  props,
  bodyColumns,
  columnKeyOf: column => columnKey(column.props as ColumnProps, column.uid),
  emit: emitAny
})
const scrollEl = ref<HTMLElement | null>(null)

// ---------- 列模型 ----------
const frozenOffsets = computed(() =>
  computeFrozenOffsets(bodyColumns.value, column => resize.columnWidths.value[columnKey(column.props, column.uid)])
)
const headerGroupRows = computed<HeaderRowModel[]>(() => {
  void registry.revision.value
  return registry.groups.value
    .filter(group => group.type === 'header')
    .flatMap(group =>
      groupRows(registry.rows.value, group.uid)
        .map(row => ({ uid: row.uid, cells: rowCells(registry.instances.value, row.uid) }))
        .filter(row => row.cells.length > 0)
    )
})
const footerGroupRows = computed<HeaderRowModel[]>(() => {
  void registry.revision.value
  return registry.groups.value
    .filter(group => group.type === 'footer')
    .flatMap(group =>
      groupRows(registry.rows.value, group.uid)
        .map(row => ({ uid: row.uid, cells: rowCells(registry.instances.value, row.uid) }))
        .filter(row => row.cells.length > 0)
    )
})

// ---------- 数据流水线：筛选 → 排序 → 分页 → 扁平行 ----------
const effectiveGlobalFilterFields = computed(() => {
  const fields = props.globalFilterFields ?? []
  const excluded = new Set(
    bodyColumns.value
      .filter(column => column.props.excludeGlobalFilter && typeof column.props.field === 'string')
      .map(column => column.props.field as string)
  )
  return fields.filter(field => typeof field !== 'string' || !excluded.has(field))
})

const filteredRows = computed(() => {
  const source = props.value ?? []
  if (props.lazy) return source
  return applyFilters(source, state.filters.value, {
    locale: props.filterLocale,
    globalFilterFields: effectiveGlobalFilterFields.value,
    columns: bodyColumns.value.map(column => column.props)
  })
})

const sortedRows = computed(() => {
  if (props.lazy) return filteredRows.value
  return applySort(filteredRows.value, state.sortState.value, {
    sortMode: props.sortMode,
    locale: props.filterLocale,
    nullSortOrder: props.nullSortOrder
  })
})

const pagedRows = computed(() => {
  if (props.lazy || !props.paginator) return sortedRows.value
  return paginateSlice(sortedRows.value, state.first.value, state.rows.value)
})

const reorder = useDataTableReorder(props, registry, emitAny, {
  bodyColumns,
  columnKeyOf: column => columnKey(column.props as ColumnProps, column.uid),
  isRowSelected: row => selectionApi.isSelected(row),
  pagedRows,
  columnSelection
})

// 父级 v-model:select-all 受控同步
watch(
  [() => props.selectAll, pagedRows],
  ([value, rows]) => selectionApi.syncSelectAll(value, rows),
  { immediate: true }
)

const totalRecordsComputed = computed(() =>
  props.lazy ? (props.totalRecords ?? (props.value ?? []).length) : sortedRows.value.length
)

const flatRows = computed(() =>
  buildFlatRows(pagedRows.value, {
    expandedRows: state.expandedRows.value,
    dataKey: props.dataKey,
    rowGroupMode: props.rowGroupMode,
    groupRowsBy: props.groupRowsBy,
    expandableRowGroups: props.expandableRowGroups,
    expandedRowGroups: state.expandedRowGroups.value,
    withGroupFooter: !!slots.groupfooter
  })
)

const groupFields = computed<(string | ((data: any) => any))[]>(() => {
  if (!props.groupRowsBy) return []
  return Array.isArray(props.groupRowsBy) ? props.groupRowsBy : [props.groupRowsBy]
})

// ---------- 行键盘导航 ----------
const keyboard = useDataTableKeyboard({
  props,
  flatRows,
  pagedRows,
  first: state.first,
  rows: state.rows,
  filters: state.filters,
  selectionApi,
  emitSelection: value => {
    selectionApi.inner.value = value
    emit('update:selection', value)
    emit('selection-change', value)
  }
})

// ---------- 渲染辅助 ----------
const rootClasses = computed(() => [
  'g-datatable',
  {
    'g-datatable--gridlines': props.showGridlines,
    'g-datatable--striped': props.stripedRows,
    'g-datatable--hoverable': props.rowHover,
    [`g-datatable--${props.size}`]: !!props.size,
    'g-datatable--scrollable': props.scrollable,
    // 存在纵向滚动容器时才启用表头/冻结行吸附，避免非滚动表格吸附到页面滚动条
    'g-datatable--scroll-y': props.scrollable && !!props.scrollHeight,
    'g-datatable--flex': props.scrollable && props.scrollHeight === 'flex',
    'g-datatable--row-select-drag': reorder.rowDragMode.value === 'selection',
    'g-datatable--column-drag': columnSelection.dragArmed.value
  }
])

const scrollStyle = computed(() => {
  if (!props.scrollable || !props.scrollHeight) return undefined
  // 官方 flex 模式：高度由 flex 父容器决定，不写 max-height
  if (props.scrollHeight === 'flex') return undefined
  return { maxHeight: props.scrollHeight, overflow: 'auto' }
})

const showTopPaginator = computed(() => props.paginator && (props.paginatorPosition === 'top' || props.paginatorPosition === 'both'))
const showBottomPaginator = computed(() => props.paginator && (props.paginatorPosition === 'bottom' || props.paginatorPosition === 'both'))

const totalColspan = computed(() => Math.max(1, bodyColumns.value.length))

function columnKey(column: ColumnProps, uid: number): string {
  return column.columnKey ?? (typeof column.field === 'string' ? column.field : `col-${uid}`)
}

function isGroupFieldColumn(column: ColumnProps): boolean {
  return groupFields.value.some(field => field === column.field)
}

function handleRowClick(event: MouseEvent, row: any, index: number): void {
  if (columnSelection.hasSelection.value) columnSelection.clear()
  emit('row-click', { originalEvent: event, data: row, index })
  selectionApi.onRowClick(event, row, index)
}

function handleRowDblClick(event: MouseEvent, row: any, index: number): void {
  emit('row-dblclick', { originalEvent: event, data: row, index })
}

// contextMenuSelection 受控镜像：prop 优先，右键未回写时内部仍同步高亮
const internalContextSelection = ref<any>(props.contextMenuSelection)
watch(() => props.contextMenuSelection, value => { internalContextSelection.value = value })

function isContextSelected(row: any): boolean {
  const selection = internalContextSelection.value
  if (selection == null || row == null) return false
  if (props.dataKey) {
    return String(getItemKey(row, 0, props.dataKey)) === String(getItemKey(selection, 0, props.dataKey))
  }
  return selection === row || deepEquals(selection, row)
}

function handleRowContextMenu(event: MouseEvent, row: any, index: number): void {
  const target = event.target as Element | null
  const cell = target?.closest?.('td[data-g-col-key]') as HTMLElement | null
  const key = cell?.dataset.gColKey
  const column = key ? bodyColumns.value.find(item => columnKey(item.props as ColumnProps, item.uid) === key) : undefined
  if (column && columnSelection.handleContextMenu(event, column)) return
  if (props.contextMenu) {
    event.preventDefault()
    internalContextSelection.value = row
    emit('update:contextMenuSelection', row)
  }
  emit('row-contextmenu', { originalEvent: event, data: row, index })
}

// ---------- CSV 导出 ----------
function exportCSV(options?: { selectionOnly?: boolean }): void {
  const selection = props.selection
  const rows =
    options?.selectionOnly && Array.isArray(selection) && selection.length > 0 ? selection : sortedRows.value
  const csv = toCSV({
    columns: bodyColumns.value.map(column => column.props),
    rows,
    csvSeparator: props.csvSeparator,
    exportFunction: props.exportFunction
  })
  downloadCsvText(csv, `${props.exportFilename ?? 'download'}.csv`)
}
const bodyRef = ref<InstanceType<typeof DataTableBody> | null>(null)
function scrollToIndex(index: number) { bodyRef.value?.scrollToIndex(index) }
defineExpose({
  exportCSV,
  scrollToIndex,
  selectColumn: (key: string, options?: { additive?: boolean }) => columnSelection.select(key, options),
  clearColumnSelection: () => columnSelection.clear()
})

useDataTableStateStore({
  props,
  state,
  registry,
  resize,
  columnKeyOf: (column, uid) => columnKey(column as ColumnProps, uid),
  getSelection: () => selectionApi.inner.value,
  setSelection: value => {
    selectionApi.inner.value = value
  },
  emit: emitAny
})

const context: DataTableContext = {
  props,
  density,
  state,
  selectionApi,
  keyboard,
  editing,
  resize,
  reorder,
  columnSelection,
  scrollEl,
  emitEvent: emitAny,
  bodyColumns,
  frozenOffsets,
  headerGroupRows,
  footerGroupRows,
  flatRows,
  pagedRows,
  totalRecordsComputed,
  totalColspan,
  groupFields,
  slots,
  columnKey,
  isGroupFieldColumn,
  handleRowClick,
  handleRowDblClick,
  handleRowContextMenu,
  isContextSelected
}
provide(G_DATA_TABLE_CONTEXT, context)
</script>

<style scoped src="./GDataTable.styles.css"></style>
