<template>
  <tr
    class="g-datatable__row"
    :class="rowClasses"
    :style="rowStyle"
    :data-g-row-index="focusIndex ?? undefined"
    :draggable="rowDraggable || undefined"
    :tabindex="focusIndex == null ? undefined : ctx.keyboard.tabindexFor(focusIndex)"
    :aria-selected="ctx.props.selectionMode ? ctx.selectionApi.isSelected(flatRow.row) : undefined"
    @focus="onRowFocus"
    @keydown="onRowKeydown"
    @click="ctx.handleRowClick($event, flatRow.row, flatRow.dataIndex)"
    @dblclick="ctx.handleRowDblClick($event, flatRow.row, flatRow.dataIndex)"
    @contextmenu="ctx.handleRowContextMenu($event, flatRow.row, flatRow.dataIndex)"
    @dragstart="ctx.reorder.onRowDragStart($event, flatRow, props.frozen)"
    @dragover="ctx.reorder.onRowDragOver($event, flatRow, props.frozen)"
    @dragleave="ctx.reorder.onRowDragLeave($event)"
    @drop="ctx.reorder.onRowDrop($event, flatRow, props.frozen)"
    @dragend="ctx.reorder.onRowDragEnd()"
  >
    <template v-for="column in ctx.bodyColumns.value" :key="column.uid">
      <!-- rowspan 分组：非首行跳过组字段列 -->
      <DataTableCell
        v-if="!skipCell(column.props)"
        :rowspan="cellRowspan(column.props)"
        :class="[bodyCellClasses(column.props), { 'g-datatable__cell--column-selected': ctx.columnSelection.isColumnSelected(column) }]"
        :cell-style="bodyCellStyle(column.props)"
        :density="column.density?.value"
        :item-size="itemSize ? itemSize * (cellRowspan(column.props) ?? 1) : undefined"
        :gridlines="ctx.props.showGridlines"
        :size="ctx.props.size"
        :editing="isCellInEdit(column.props)"
        :data-g-col-key="ctx.columnKey(column.props, column.uid)"
        @click="onCellClick(column.props)"
        @keydown.enter="onCellEnter(column.props)"
        @keydown.esc="onCellEsc(column.props)"
        @focusout="onCellFocusOut(column.props, $event)"
      >
        <!-- 选择列 -->
        <span v-if="column.props.selectionMode" class="g-datatable__selection-cell">
          <input
            :type="column.props.selectionMode === 'multiple' ? 'checkbox' : 'radio'"
            class="g-datatable__checkbox"
            :name="column.props.selectionMode === 'single' ? 'g-datatable-radio' : undefined"
            :checked="ctx.selectionApi.isSelected(flatRow.row)"
            :aria-label="t('ui.dataTable.selectRow')"
            @click.stop
            @change="ctx.selectionApi.onRowToggle($event, flatRow.row, flatRow.dataIndex, column.props.selectionMode)"
          />
        </span>
        <!-- 展开列 -->
        <button
          v-else-if="column.props.expander"
          type="button"
          class="g-datatable__row-toggler"
          :aria-label="isExpanded ? t('ui.dataTable.collapseRow') : t('ui.dataTable.expandRow')"
          :aria-expanded="isExpanded"
          @click.stop="ctx.state.toggleRowExpansion(flatRow.row, flatRow.dataIndex)"
        >
          <i v-if="isExpanded && ctx.props.expandedRowIcon" :class="ctx.props.expandedRowIcon" />
          <i v-else-if="!isExpanded && ctx.props.collapsedRowIcon" :class="ctx.props.collapsedRowIcon" />
          <DdChevronDown v-else-if="isExpanded" size="16" />
          <DdChevronRight v-else size="16" />
        </button>
        <!-- 行拖拽列 -->
        <template v-else-if="column.props.rowReorder">
          <span
            v-if="ctx.reorder.rowDragMode.value === 'handle'"
            class="g-datatable__reorder-handle"
            :draggable="!frozen || undefined"
            :aria-label="t('ui.dataTable.reorderRow')"
            @dragstart.stop="ctx.reorder.onRowHandleDragStart($event, flatRow)"
            @dragend.stop="ctx.reorder.onRowDragEnd()"
          >
            <ColumnSlot
              v-if="column.slots.rowreordericon"
              :density="column.density?.value"
              :slot="column.slots.rowreordericon"
              :scope="{ data: flatRow.row, field: column.props.field, index: flatRow.dataIndex, rowIndex: flatRow.index }"
            />
            <i v-else-if="column.props.rowReorderIcon" :class="column.props.rowReorderIcon" aria-hidden="true" />
            <svg
              v-else
              class="g-datatable__reorder-handle-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M5 7h14M5 12h14M5 17h14" />
            </svg>
          </span>
        </template>
        <!-- 行编辑列 -->
        <span v-else-if="column.props.rowEditor" class="g-datatable__row-editor">
          <template v-if="isRowEditing">
            <button
              type="button"
              class="g-datatable__row-editor-button"
              :aria-label="t('ui.dataTable.saveRow')"
              v-bind="ctx.props.editButtonProps"
              @click.stop="ctx.editing.saveRowEdit(flatRow.row, flatRow.dataIndex)"
            >
              <DdCheck size="16" />
            </button>
            <button
              type="button"
              class="g-datatable__row-editor-button"
              :aria-label="t('ui.dataTable.cancelEdit')"
              v-bind="ctx.props.editButtonProps"
              @click.stop="ctx.editing.cancelRowEdit(flatRow.row, flatRow.dataIndex)"
            >
              <DdClose size="16" />
            </button>
          </template>
          <button
            v-else
            type="button"
            class="g-datatable__row-editor-button"
            :aria-label="t('ui.dataTable.editRow')"
            v-bind="ctx.props.editButtonProps"
            @click.stop="ctx.editing.startRowEdit(flatRow.row, flatRow.dataIndex)"
          >
            <DdEdit size="16" />
          </button>
        </span>
        <!-- 编辑态单元格 -->
        <ColumnSlot
          v-else-if="isCellInEdit(column.props) && column.slots.editor"
          :density="column.density?.value"
          :slot="column.slots.editor"
          :scope="editorScope(column.props)"
        />
        <!-- 普通单元格 -->
        <ColumnSlot
          v-else-if="column.slots.body"
          :density="column.density?.value"
          :slot="column.slots.body"
          :scope="bodyScope(column.props)"
        />
        <template v-else>{{ cellText(column.props) }}</template>
      </DataTableCell>
    </template>
  </tr>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdCheck, DdChevronDown, DdChevronRight, DdClose, DdEdit } from '../icon/ddCompatIcons'
import ColumnSlot from './ColumnSlot'
import DataTableCell from './DataTableCell.vue'
import { G_DATA_TABLE_CONTEXT } from './dataTableContext'
import type { FlatRow } from './dataTableRows'
import { resolveFieldValue } from './listUtils'
import type { ColumnProps } from '../types'

const { t } = useI18n()
const props = withDefaults(
  defineProps<{ flatRow: FlatRow; frozen?: boolean; focusIndex?: number | null; itemSize?: number }>(),
  { frozen: false, focusIndex: null }
)
const ctx = inject(G_DATA_TABLE_CONTEXT)!

function onRowFocus(): void {
  if (props.focusIndex != null) ctx.keyboard.onRowFocus(props.focusIndex)
}

function onRowKeydown(event: KeyboardEvent): void {
  if (props.focusIndex != null) ctx.keyboard.handleKeydown(event, props.focusIndex)
}

const isExpanded = computed(() => ctx.state.isRowExpanded(props.flatRow.row, props.flatRow.dataIndex))
const isRowEditing = computed(
  () => ctx.props.editMode === 'row' && ctx.editing.isRowEditing(props.flatRow.row, props.flatRow.dataIndex)
)

const rowClasses = computed(() => [
  ctx.props.rowClass?.(props.flatRow.row, props.flatRow.dataIndex),
  {
    'g-datatable__row--selected': ctx.props.highlightOnSelect !== false && ctx.selectionApi.isSelected(props.flatRow.row),
    'g-datatable__row--striped': ctx.props.stripedRows && props.flatRow.dataIndex % 2 === 1,
    'g-datatable__row--hoverable': ctx.props.rowHover,
    'g-datatable__row--frozen': props.frozen,
    'g-datatable__row--editing': isRowEditing.value,
    'g-datatable__row--reorderable': rowSelectDraggable.value,
    'g-datatable__row--dragging': ctx.reorder.rowDragIndex.value === props.flatRow.dataIndex,
    'g-datatable__row--drop-target': ctx.reorder.rowDropIndex.value === props.flatRow.dataIndex,
    'g-datatable__row--context-selected': ctx.isContextSelected(props.flatRow.row)
  }
])

const rowDraggable = computed(() => ctx.reorder.rowDraggable(props.flatRow, props.frozen))
const rowSelectDraggable = computed(() => ctx.reorder.rowSelectDraggable(props.flatRow, props.frozen))

const rowStyle = computed(() => ctx.props.rowStyle?.(props.flatRow.row, props.flatRow.dataIndex))

function isGroupField(column: ColumnProps): boolean {
  return ctx.isGroupFieldColumn(column)
}

function skipCell(column: ColumnProps): boolean {
  return (
    ctx.props.rowGroupMode === 'rowspan' &&
    isGroupField(column) &&
    props.flatRow.groupSpan !== undefined &&
    props.flatRow.groupSpan === 0
  )
}

function cellRowspan(column: ColumnProps): number | undefined {
  if (
    ctx.props.rowGroupMode === 'rowspan' &&
    isGroupField(column) &&
    props.flatRow.groupSpan !== undefined &&
    props.flatRow.groupSpan > 0
  ) {
    return props.flatRow.groupSpan
  }
  return undefined
}

function frozenStyle(column: ColumnProps): Record<string, string> | undefined {
  if (!column.frozen) return undefined
  const offset = ctx.frozenOffsets.value.get(column) ?? 0
  return column.alignFrozen === 'right' ? { right: `${offset}px` } : { left: `${offset}px` }
}

function bodyCellStyle(column: ColumnProps): any {
  return [column.style as any, column.bodyStyle as any, frozenStyle(column)]
}

function bodyCellClasses(column: ColumnProps) {
  const bodyClass = column.bodyClass as any
  return [
    'g-datatable__cell',
    column.class as any,
    typeof bodyClass === 'function' ? bodyClass(props.flatRow.row) : bodyClass,
    {
      'g-datatable__cell--selected': ctx.selectionApi.isSelected(props.flatRow.row),
      'g-datatable__cell--frozen': !!column.frozen,
      'g-datatable__cell--frozen-right': column.frozen && column.alignFrozen === 'right',
      'g-datatable__cell--editing': isCellInEdit(column)
    }
  ]
}

function isCellInEdit(column: ColumnProps): boolean {
  if (isRowEditing.value && !!column.field) return true
  if (ctx.props.editMode !== 'cell') return false
  return ctx.editing.isCellEditing(props.flatRow.row, column.field, props.flatRow.dataIndex)
}

function onCellClick(column: ColumnProps): void {
  if (ctx.props.editMode !== 'cell' || props.frozen) return
  if (typeof column.field !== 'string') return
  if (!ctx.bodyColumns.value.some(instance => instance.props === column && instance.slots.editor)) return
  ctx.editing.startCellEdit(props.flatRow.row, column.field, props.flatRow.dataIndex)
}

function onCellEnter(column: ColumnProps): void {
  if (ctx.props.editMode !== 'cell') return
  ctx.editing.completeCellEdit(props.flatRow.row, typeof column.field === 'string' ? column.field : undefined, props.flatRow.dataIndex)
}

function onCellEsc(column: ColumnProps): void {
  if (ctx.props.editMode === 'cell') {
    ctx.editing.cancelCellEdit(props.flatRow.row, typeof column.field === 'string' ? column.field : undefined, props.flatRow.dataIndex)
  } else if (isRowEditing.value) {
    ctx.editing.cancelRowEdit(props.flatRow.row, props.flatRow.dataIndex)
  }
}

function onCellFocusOut(column: ColumnProps, event: FocusEvent): void {
  if (ctx.props.editMode !== 'cell') return
  const cell = event.currentTarget as HTMLElement
  if (event.relatedTarget && cell.contains(event.relatedTarget as Node)) return
  ctx.editing.completeCellEdit(props.flatRow.row, typeof column.field === 'string' ? column.field : undefined, props.flatRow.dataIndex)
}

function editorScope(column: ColumnProps) {
  return {
    data: isRowEditing.value ? ctx.editing.rowEditCopy(props.flatRow.row, props.flatRow.dataIndex) : props.flatRow.row,
    field: column.field,
    index: props.flatRow.dataIndex,
    rowIndex: props.flatRow.index,
    editing: true
  }
}

function bodyScope(column: ColumnProps) {
  return {
    data: props.flatRow.row,
    field: column.field,
    index: props.flatRow.dataIndex,
    rowIndex: props.flatRow.index,
    expanded: isExpanded.value,
    selected: ctx.selectionApi.isSelected(props.flatRow.row),
    frozenRow: props.frozen
  }
}

function cellText(column: ColumnProps): string {
  const value = resolveFieldValue(props.flatRow.row, column.field)
  return value === undefined || value === null ? '' : String(value)
}
</script>
