<template>
  <span ref="rootEl" class="g-datatable__filter-menu-wrap">
    <button
      type="button"
      class="g-datatable__filter-menu-button"
      :class="{ 'g-datatable__filter-menu-button--active': hasFilter }"
      :aria-label="t('ui.dataTable.filter')"
      :aria-expanded="open"
      v-bind="ctx.props.filterButtonProps"
      @click.stop="toggle"
    >
      <RiFilter3Line size="14" />
    </button>
    <div
      v-if="open"
      class="g-datatable__filter-menu"
      :class="column.props.filterMenuClass as any"
      :style="column.props.filterMenuStyle as any"
      @click.stop
    >
      <div
        v-if="showOperator"
        class="g-datatable__filter-menu-row"
        :class="column.props.filterHeaderClass as any"
        :style="column.props.filterHeaderStyle as any"
      >
        <label class="g-datatable__filter-menu-label">{{ t('ui.dataTable.operator') }}</label>
        <select v-model="model.operator" class="g-datatable__filter-select" :aria-label="t('ui.dataTable.operator')">
          <option value="and">{{ t('ui.dataTable.matchAll') }}</option>
          <option value="or">{{ t('ui.dataTable.matchAny') }}</option>
        </select>
      </div>
      <div
        v-for="(constraint, index) in model.constraints"
        :key="index"
        class="g-datatable__filter-menu-rule"
      >
        <select
          v-if="showMatchModes"
          v-model="constraint.matchMode"
          class="g-datatable__filter-select"
          :aria-label="t('ui.dataTable.filter')"
        >
          <option v-for="option in matchModeOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
        <input
          :id="filterMenuIdBase + '-rule-' + index"
          v-model="constraint.value"
          :type="inputType"
          name="g-datatable-filter-menu"
          class="g-datatable__filter-input"
          :aria-label="t('ui.dataTable.value')"
          @keyup.enter="apply"
        />
        <button
          v-if="model.constraints.length > 1"
          type="button"
          class="g-datatable__filter-remove"
          :aria-label="t('ui.dataTable.removeRule')"
          @click="removeConstraint(index)"
        >
          <RiDeleteBinLine size="14" />
        </button>
      </div>
      <button
        v-if="showAddButton && model.constraints.length < maxConstraints"
        type="button"
        class="g-datatable__filter-add"
        @click="addConstraint"
      >
        <RiAddLine size="14" />
        <span>{{ t('ui.dataTable.addRule') }}</span>
      </button>
      <div class="g-datatable__filter-menu-footer">
        <button v-if="showClearButton" type="button" class="g-datatable__filter-clear" @click="clear">
          {{ t('ui.dataTable.clear') }}
        </button>
        <button v-if="showApplyButton" type="button" class="g-datatable__filter-apply" @click="apply">
          {{ t('ui.dataTable.apply') }}
        </button>
      </div>
    </div>
  </span>
</template>

<script setup lang="ts">
import { computed, onUnmounted, reactive, ref, inject, watch, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiAddLine, RiDeleteBinLine, RiFilter3Line } from '@remixicon/vue'
import { G_DATA_TABLE_CONTEXT } from './dataTableContext'
import type { GColumnInstance } from './columnRegistry'
import { cloneFilters, defaultMatchMode, getFilterMeta, isEmptyFilterValue, isFilterMeta } from './dataTableFilter'
import type { FilterConstraint, FilterOperator } from '../types'

const { t } = useI18n()
const props = defineProps<{ column: GColumnInstance }>()
const ctx = inject(G_DATA_TABLE_CONTEXT)!
const filterMenuIdBase = useId()

const rootEl = ref<HTMLElement | null>(null)
const open = ref(false)
const model = reactive<{ operator: FilterOperator; constraints: FilterConstraint[] }>({
  operator: 'and',
  constraints: []
})

const columnProps = computed(() => props.column.props)
const filterKey = computed(() => {
  const field = columnProps.value.filterField ?? columnProps.value.field
  if (typeof field === 'string') return columnProps.value.columnKey ?? field
  return columnProps.value.columnKey ?? null
})

const showOperator = computed(() => columnProps.value.showFilterOperator !== false)
const showMatchModes = computed(() => columnProps.value.showFilterMatchModes !== false)
const showClearButton = computed(() => columnProps.value.showClearButton !== false)
const showApplyButton = computed(() => columnProps.value.showApplyButton !== false)
const showAddButton = computed(() => columnProps.value.showAddButton !== false)
const maxConstraints = computed(() => columnProps.value.maxConstraints ?? 2)

const MATCH_MODES_BY_TYPE: Record<string, string[]> = {
  text: ['startsWith', 'contains', 'notContains', 'endsWith', 'equals', 'notEquals'],
  numeric: ['equals', 'notEquals', 'lt', 'lte', 'gt', 'gte', 'between'],
  date: ['dateIs', 'dateIsNot', 'dateBefore', 'dateAfter'],
  boolean: ['equals']
}

const matchModeOptions = computed(() => {
  if (columnProps.value.filterMatchModeOptions) return columnProps.value.filterMatchModeOptions
  const modes = MATCH_MODES_BY_TYPE[columnProps.value.dataType ?? 'text'] ?? MATCH_MODES_BY_TYPE.text
  return modes.map(mode => ({ label: t(`ui.dataTable.matchModes.${mode}`), value: mode }))
})

const inputType = computed(() => {
  if (columnProps.value.dataType === 'numeric') return 'number'
  if (columnProps.value.dataType === 'date') return 'date'
  return 'text'
})

const hasFilter = computed(() => {
  if (!filterKey.value) return false
  const meta = ctx.state.filters.value[filterKey.value]
  if (!meta) return false
  if (isFilterMeta(meta)) return (meta.constraints ?? []).some(constraint => !isEmptyFilterValue(constraint.value))
  return !isEmptyFilterValue(meta.value)
})

function newConstraint(): FilterConstraint {
  return { value: '', matchMode: columnProps.value.filterMatchMode ?? defaultMatchMode(columnProps.value.dataType) }
}

function loadModel(): void {
  if (!filterKey.value) return
  const meta = getFilterMeta(ctx.state.filters.value, filterKey.value)
  model.operator = meta.operator ?? 'and'
  model.constraints = (meta.constraints ?? []).map(constraint => ({ ...constraint }))
  if (model.constraints.length === 0) model.constraints.push(newConstraint())
}

function commit(): void {
  if (!filterKey.value) return
  const existing = ctx.state.filters.value[filterKey.value]
  const active = model.constraints.filter(constraint => !isEmptyFilterValue(constraint.value))
  // 空模型且本就无筛选时不产生冗余 update（打开菜单不应触发 emit）
  if (active.length === 0 && !existing) return
  const next = cloneFilters(ctx.state.filters.value)
  if (active.length === 0) delete next[filterKey.value]
  else next[filterKey.value] = { operator: model.operator, constraints: model.constraints.map(c => ({ ...c })) }
  ctx.state.updateFilters(next)
}

function apply(): void {
  commit()
  close()
}

function clear(): void {
  if (filterKey.value && ctx.state.filters.value[filterKey.value]) {
    const next = cloneFilters(ctx.state.filters.value)
    delete next[filterKey.value]
    ctx.state.updateFilters(next)
  }
  model.operator = 'and'
  model.constraints = [newConstraint()]
  close()
}

function addConstraint(): void {
  model.constraints.push(newConstraint())
}

function removeConstraint(index: number): void {
  model.constraints.splice(index, 1)
}

function onDocumentMouseDown(event: MouseEvent): void {
  if (rootEl.value && !rootEl.value.contains(event.target as Node)) close()
}

function onDocumentKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') close()
}

function show(): void {
  loadModel()
  open.value = true
  document.addEventListener('mousedown', onDocumentMouseDown)
  document.addEventListener('keydown', onDocumentKeydown)
}

function close(): void {
  open.value = false
  document.removeEventListener('mousedown', onDocumentMouseDown)
  document.removeEventListener('keydown', onDocumentKeydown)
}

function toggle(): void {
  if (open.value) close()
  else show()
}

watch(
  model,
  () => {
    if (open.value && !showApplyButton.value) commit()
  },
  { deep: true }
)

onUnmounted(() => {
  document.removeEventListener('mousedown', onDocumentMouseDown)
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>
