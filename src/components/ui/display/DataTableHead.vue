<template>
  <thead class="g-datatable__thead">
    <!-- ColumnGroup 多级表头 -->
    <template v-if="ctx.headerGroupRows.value.length > 0">
      <tr v-for="row in ctx.headerGroupRows.value" :key="row.uid" class="g-datatable__header-row">
        <th
          v-for="cell in row.cells"
          :key="cell.uid"
          :rowspan="cell.props.rowspan"
          :colspan="cell.props.colspan"
          :scope="(cell.props.colspan ?? 1) > 1 ? 'colgroup' : 'col'"
          :class="headerCellClasses(cell)"
          :style="[columnDensityStyle(cell), cell.props.style as any, cell.props.headerStyle as any, headerFrozenStyle(cell)]"
          :aria-sort="ariaSort(cell)"
          @click="onHeaderClick($event, cell)"
        >
          <div class="g-datatable__header-content" :class="{ 'g-datatable__header-content--sortable': cell.props.sortable }">
            <ColumnSlot v-if="cell.slots.header" :density="cell.density?.value" :slot="cell.slots.header" :scope="headerScope(cell)" />
            <span v-else>{{ cell.props.header }}</span>
            <span v-if="cell.props.sortable" class="g-datatable__sort-icon">
              <DdArrowUp v-if="sortOrderOf(cell) === 1" size="14" />
              <DdArrowDown v-else-if="sortOrderOf(cell) === -1" size="14" />
              <DdSort v-else size="14" class="g-datatable__sort-icon--inactive" />
            </span>
            <span
              v-if="multiSortBadge(cell) !== null"
              class="g-datatable__sort-badge"
              :aria-label="t('ui.dataTable.sortPriority', { index: multiSortBadge(cell) })"
            >{{ multiSortBadge(cell) }}</span>
          </div>
        </th>
      </tr>
    </template>
    <!-- 平铺表头 -->
    <tr v-else class="g-datatable__header-row">
      <th
        v-for="column in ctx.bodyColumns.value"
        :key="column.uid"
        scope="col"
        :class="headerCellClasses(column)"
        :style="[columnDensityStyle(column), column.props.style as any, column.props.headerStyle as any, ctx.resize.columnWidthStyle(column, ctx.columnKey(column.props, column.uid)), headerFrozenStyle(column)]"
        :aria-sort="ariaSort(column)"
        :draggable="ctx.reorder.columnDraggable(column) || undefined"
        @click="onHeaderClick($event, column)"
        @contextmenu="onHeaderContextMenu($event, column)"
        @dragstart="ctx.reorder.onColumnDragStart($event, column)"
        @dragover="ctx.reorder.onColumnDragOver($event, column)"
        @dragleave="ctx.reorder.onColumnDragLeave($event)"
        @drop="ctx.reorder.onColumnDrop($event, column)"
        @dragend="ctx.reorder.onColumnDragEnd()"
      >
        <!-- 特殊列：sr-only 列名让数据单元格有可识别表头（axe td-has-header） -->
        <span v-if="column.props.selectionMode" class="g-datatable__selection-cell">
          <input
            v-if="column.props.selectionMode === 'multiple'"
            type="checkbox"
            class="g-datatable__checkbox"
            :checked="allVisibleSelected"
            :aria-label="t('ui.dataTable.selectAll')"
            @click.stop
            @change="ctx.selectionApi.onSelectAllToggle($event, ctx.pagedRows.value)"
          />
          <span class="sr-only">{{ t('ui.dataTable.selectionColumn') }}</span>
        </span>
        <span v-else-if="column.props.expander" class="sr-only">{{ t('ui.dataTable.expanderColumn') }}</span>
        <span v-else-if="column.props.rowReorder" class="sr-only">{{ t('ui.dataTable.reorderColumn') }}</span>
        <span v-else-if="column.props.rowEditor" class="sr-only">{{ t('ui.dataTable.editorColumn') }}</span>
        <div v-else class="g-datatable__header-content" :class="{ 'g-datatable__header-content--sortable': column.props.sortable }">
          <ColumnSlot v-if="column.slots.header" :density="column.density?.value" :slot="column.slots.header" :scope="headerScope(column)" />
          <span v-else>{{ column.props.header }}</span>
          <span v-if="column.props.sortable" class="g-datatable__sort-icon">
            <DdArrowUp v-if="sortOrderOf(column) === 1" size="14" />
            <DdArrowDown v-else-if="sortOrderOf(column) === -1" size="14" />
            <DdSort v-else size="14" class="g-datatable__sort-icon--inactive" />
          </span>
          <span
            v-if="multiSortBadge(column) !== null"
            class="g-datatable__sort-badge"
            :aria-label="t('ui.dataTable.sortPriority', { index: multiSortBadge(column) })"
          >{{ multiSortBadge(column) }}</span>
          <DataTableFilterMenu
            v-if="ctx.props.filterDisplay === 'menu' && column.props.showFilterMenu !== false && filterFieldKey(column)"
            :column="column"
          />
        </div>
        <span
          v-if="ctx.resize.enabled.value && !column.props.selectionMode && !column.props.expander && !column.props.rowReorder && !column.props.rowEditor && !column.props.frozen"
          class="g-datatable__resize-handle"
          :aria-label="t('ui.dataTable.resizeColumn')"
          @mousedown.stop="ctx.resize.onResizeStart($event, column, ctx.columnKey(column.props, column.uid))"
          @click.stop
        />
        <span
          v-if="dropPositionOf(column)"
          class="g-datatable__reorder-indicator"
          :class="{
            'g-datatable__reorder-indicator--before': dropPositionOf(column) === 'before',
            'g-datatable__reorder-indicator--after': dropPositionOf(column) === 'after'
          }"
          aria-hidden="true"
        >
          <DdArrowDown size="16" class="g-datatable__reorder-indicator-top" />
          <DdArrowUp size="16" class="g-datatable__reorder-indicator-bottom" />
        </span>
      </th>
    </tr>
    <!-- 行式筛选 -->
    <tr v-if="ctx.props.filterDisplay === 'row'" class="g-datatable__filter-row">
      <th v-for="cell in filterCells" :key="cell.uid" class="g-datatable__filter-cell" :style="[columnDensityStyle(cell), cell.props.style as any, cell.props.headerStyle as any]">
        <template v-if="filterFieldKey(cell)">
          <ColumnSlot
            v-if="cell.slots.filter"
            :density="cell.density?.value"
            :slot="cell.slots.filter"
            :scope="{ filterModel: filterModelFor(cell), filterCallback: () => commitFilter(cell) }"
          />
          <input
            v-else
            :id="filterIdBase + '-filter-' + cell.uid"
            type="text"
            name="g-datatable-filter"
            class="g-datatable__filter-input"
            :value="filterModelFor(cell).value"
            :placeholder="t('ui.dataTable.filter')"
            :aria-label="t('ui.dataTable.filterBy', { field: filterFieldKey(cell) })"
            v-bind="ctx.props.filterInputProps"
            @input="onFilterInput(cell, $event)"
          />
        </template>
      </th>
    </tr>
  </thead>
</template>

<script setup lang="ts">
import { computed, inject, reactive, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdArrowDown, DdArrowUp, DdSort } from '../icon/ddCompatIcons'
import ColumnSlot from './ColumnSlot'
import DataTableFilterMenu from './DataTableFilterMenu.vue'
import { G_DATA_TABLE_CONTEXT } from './dataTableContext'
import { columnDensityStyle, type GColumnInstance } from './columnRegistry'
import { cloneFilters, defaultMatchMode, isFilterMeta } from './dataTableFilter'

const { t } = useI18n()
const ctx = inject(G_DATA_TABLE_CONTEXT)!
const filterIdBase = useId()

// 每个列的筛选编辑模型（filterModel 语义：先改模型，filterCallback 提交）
const filterModels = reactive<Record<number, { value: any; matchMode: string }>>({})
watch(() => ctx.state.filters.value, () => {
  for (const key of Object.keys(filterModels)) delete filterModels[Number(key)]
}, { deep: true })

// 筛选行与表头列一一对应：特殊列（选择/展开/重排/行编辑）无 field，模板里渲染为空单元格
const filterCells = computed<GColumnInstance[]>(() => {
  if (ctx.headerGroupRows.value.length > 0) {
    const lastRow = ctx.headerGroupRows.value[ctx.headerGroupRows.value.length - 1]
    return lastRow.cells
  }
  return ctx.bodyColumns.value
})

const allVisibleSelected = computed(() => ctx.selectionApi.allSelected(ctx.pagedRows.value))

function sortFieldOf(column: GColumnInstance): string | ((data: any) => any) | undefined {
  return column.props.sortField ?? column.props.field
}

function sortOrderOf(column: GColumnInstance): number | null {
  const field = sortFieldOf(column)
  if (field === undefined) return null
  const state = ctx.state.sortState.value
  if (ctx.props.sortMode === 'multiple' && state.multiSortMeta) {
    const meta = state.multiSortMeta.find(m => m.field === field)
    return meta?.order ?? null
  }
  return state.sortField === field ? state.sortOrder : null
}

function multiSortBadge(column: GColumnInstance): number | null {
  if (ctx.props.sortMode !== 'multiple') return null
  const field = sortFieldOf(column)
  if (field === undefined) return null
  const meta = ctx.state.sortState.value.multiSortMeta
  if (!meta) return null
  const index = meta.findIndex(m => m.field === field)
  return index >= 0 ? index + 1 : null
}

function ariaSort(column: GColumnInstance): 'ascending' | 'descending' | undefined {
  if (!column.props.sortable) return undefined
  const order = sortOrderOf(column)
  if (order === 1) return 'ascending'
  if (order === -1) return 'descending'
  return undefined
}

function headerCellClasses(column: GColumnInstance) {
  return [
    'g-datatable__header-cell',
    column.props.class as any,
    column.props.headerClass as any,
    {
      'g-datatable__header-cell--sortable': column.props.sortable,
      'g-datatable__header-cell--sorted': sortOrderOf(column) != null,
      'g-datatable__header-cell--reorderable': ctx.reorder.columnDraggable(column),
      'g-datatable__header-cell--column-selected': ctx.columnSelection.isColumnSelected(column),
      'g-datatable__header-cell--frozen': !!column.props.frozen,
      'g-datatable__header-cell--frozen-right': column.props.frozen && column.props.alignFrozen === 'right'
    }
  ]
}

function dropPositionOf(column: GColumnInstance): 'before' | 'after' | null {
  if (ctx.reorder.columnDropUid.value !== column.uid) return null
  return ctx.reorder.columnDropPosition.value
}

function headerFrozenStyle(column: GColumnInstance): Record<string, string> | undefined {
  if (!column.props.frozen) return undefined
  const offset = ctx.frozenOffsets.value.get(column.props) ?? 0
  return column.props.alignFrozen === 'right' ? { right: `${offset}px` } : { left: `${offset}px` }
}

function headerScope(column: GColumnInstance) {
  return { header: column.props.header, field: column.props.field, sortOrder: sortOrderOf(column) }
}

function onHeaderClick(event: MouseEvent, column: GColumnInstance): void {
  if (column.props.sortable) {
    const field = sortFieldOf(column)
    if (field === undefined) return
    ctx.state.onSort(event, field)
    return
  }
  // 未配置排序的列：左键单击列头直接选中整列（columnSelectable 开启时）
  ctx.columnSelection.handleHeaderClick(event, column)
}

function onHeaderContextMenu(event: MouseEvent, column: GColumnInstance): void {
  ctx.columnSelection.handleContextMenu(event, column)
}

function filterFieldKey(column: GColumnInstance): string | null {
  const field = column.props.filterField ?? column.props.field
  if (typeof field === 'string') return column.props.columnKey ?? field
  return column.props.columnKey ?? null
}

function filterModelFor(column: GColumnInstance): { value: any; matchMode: string } {
  if (!filterModels[column.uid]) {
    const key = filterFieldKey(column)
    const existing = key ? ctx.state.filters.value[key] : undefined
    const constraint = isFilterMeta(existing) ? existing.constraints?.[0] : existing
    filterModels[column.uid] = {
      value: constraint?.value ?? '',
      matchMode: constraint?.matchMode ?? column.props.filterMatchMode ?? defaultMatchMode(column.props.dataType)
    }
  }
  return filterModels[column.uid]
}

function onFilterInput(column: GColumnInstance, event: Event): void {
  filterModelFor(column).value = (event.target as HTMLInputElement).value
  commitFilter(column)
}

function commitFilter(column: GColumnInstance): void {
  const key = filterFieldKey(column)
  if (!key) return
  const model = filterModelFor(column)
  const next = cloneFilters(ctx.state.filters.value)
  if (model.value === '' || model.value === null || model.value === undefined) {
    delete next[key]
  } else {
    next[key] = { value: model.value, matchMode: model.matchMode }
  }
  ctx.state.updateFilters(next)
}
</script>
