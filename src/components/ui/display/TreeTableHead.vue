<template>
  <thead class="g-treetable__thead">
    <tr class="g-treetable__header-row">
      <th
        v-for="column in ctx.bodyColumns.value"
        :key="column.uid"
        scope="col"
        :class="headerCellClasses(column)"
        :style="[columnDensityStyle(column), column.props.style as any, column.props.headerStyle as any, ctx.resize.columnWidthStyle(column, ctx.columnKey(column.props, column.uid)), headerFrozenStyle(column)]"
        :aria-sort="ariaSort(column)"
        @click="onHeaderClick($event, column)"
      >
        <span v-if="column.props.selectionMode" class="g-treetable__selection-cell" />
        <div v-else class="g-treetable__header-content" :class="{ 'g-treetable__header-content--sortable': column.props.sortable }">
          <ColumnSlot v-if="column.slots.header" :density="column.density?.value" :slot="column.slots.header" :scope="headerScope(column)" />
          <span v-else>{{ column.props.header }}</span>
          <span v-if="column.props.sortable" class="g-treetable__sort-icon">
            <RiArrowUpLine v-if="sortOrderOf(column) === 1" size="14" />
            <RiArrowDownLine v-else-if="sortOrderOf(column) === -1" size="14" />
            <RiArrowUpDownLine v-else size="14" class="g-treetable__sort-icon--inactive" />
          </span>
          <span
            v-if="multiSortBadge(column) !== null"
            class="g-treetable__sort-badge"
            :aria-label="t('ui.treeTable.sortPriority', { index: multiSortBadge(column) })"
          >{{ multiSortBadge(column) }}</span>
        </div>
        <span
          v-if="ctx.resize.enabled.value && !column.props.selectionMode && !column.props.frozen"
          class="g-treetable__resize-handle"
          :aria-label="t('ui.treeTable.resizeColumn')"
          @mousedown.stop="ctx.resize.onResizeStart($event, column, ctx.columnKey(column.props, column.uid))"
          @click.stop
        />
      </th>
    </tr>
    <tr v-if="hasFilterRow" class="g-treetable__filter-row">
      <th v-for="column in filterCells" :key="column.uid" class="g-treetable__filter-cell" :style="[columnDensityStyle(column), column.props.style as any, column.props.headerStyle as any]">
        <template v-if="filterFieldKey(column)">
          <ColumnSlot
            v-if="column.slots.filter"
            :density="column.density?.value"
            :slot="column.slots.filter"
            :scope="{ filterModel: filterModelFor(column), filterCallback: () => commitFilter(column) }"
          />
          <input
            v-else
            :id="filterIdBase + '-filter-' + column.uid"
            type="text"
            name="g-treetable-filter"
            class="g-treetable__filter-input"
            :value="filterModelFor(column).value"
            :placeholder="t('ui.treeTable.filter')"
            :aria-label="t('ui.treeTable.filterBy', { field: filterFieldKey(column) })"
            @input="onFilterInput(column, $event)"
          />
        </template>
      </th>
    </tr>
  </thead>
</template>

<script setup lang="ts">
import { computed, inject, reactive, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiArrowDownLine, RiArrowUpDownLine, RiArrowUpLine } from '@remixicon/vue'
import ColumnSlot from './ColumnSlot'
import { G_TREE_TABLE_CONTEXT } from './treeTableContext'
import { columnDensityStyle, type GColumnInstance } from './columnRegistry'
import { cloneFilters, defaultMatchMode, isFilterMeta } from './dataTableFilter'

const { t } = useI18n()
const ctx = inject(G_TREE_TABLE_CONTEXT)!
const filterIdBase = useId()

const filterModels = reactive<Record<number, { value: any; matchMode: string }>>({})
watch(() => ctx.filters.value, () => {
  for (const key of Object.keys(filterModels)) delete filterModels[Number(key)]
}, { deep: true })

// 筛选行与表头列一一对应：选择列等无 field 的特殊列渲染为空单元格
const filterCells = computed<GColumnInstance[]>(() => ctx.bodyColumns.value)

const hasFilterRow = computed(() => filterCells.value.some(column => filterFieldKey(column)))

function sortFieldOf(column: GColumnInstance): string | ((data: any) => any) | undefined {
  return column.props.sortField ?? column.props.field
}

function sortOrderOf(column: GColumnInstance): number | null {
  const field = sortFieldOf(column)
  if (field === undefined) return null
  const state = ctx.sortState.value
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
  const meta = ctx.sortState.value.multiSortMeta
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
    'g-treetable__header-cell',
    column.props.class as any,
    column.props.headerClass as any,
    {
      'g-treetable__header-cell--sortable': column.props.sortable,
      'g-treetable__header-cell--sorted': sortOrderOf(column) != null,
      'g-treetable__header-cell--frozen': !!column.props.frozen,
      'g-treetable__header-cell--frozen-right': column.props.frozen && column.props.alignFrozen === 'right'
    }
  ]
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
  if (!column.props.sortable) return
  const field = sortFieldOf(column)
  if (field === undefined) return
  ctx.onSort(event, field)
}

function filterFieldKey(column: GColumnInstance): string | null {
  const field = column.props.filterField ?? column.props.field
  if (typeof field === 'string') return column.props.columnKey ?? field
  return column.props.columnKey ?? null
}

function filterModelFor(column: GColumnInstance): { value: any; matchMode: string } {
  if (!filterModels[column.uid]) {
    const key = filterFieldKey(column)
    const existing = key ? ctx.filters.value[key] : undefined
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
  const next = cloneFilters(ctx.filters.value)
  if (model.value === '' || model.value === null || model.value === undefined) {
    delete next[key]
  } else {
    next[key] = { value: model.value, matchMode: model.matchMode }
  }
  ctx.updateFilters(next)
}
</script>
