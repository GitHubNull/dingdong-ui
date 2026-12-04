<template>
  <div class="g-dataview" :class="layoutClass" :style="densityStyle">
    <GPaginator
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
    />

    <div v-if="$slots.header" class="g-dataview__header">
      <slot name="header" />
    </div>

    <div class="g-dataview__items" :class="[itemsClass, { 'g-dataview__items--empty': isActive && pagedItems.length === 0 }]">
      <slot v-if="layout === 'grid'" name="grid" :items="pagedItems" :first="first" :last="lastIndex" />
      <slot v-else name="list" :items="pagedItems" :first="first" :last="lastIndex" />
      <div v-if="pagedItems.length === 0" class="g-dataview__empty">
        <slot name="empty">{{ t('ui.dataView.empty') }}</slot>
      </div>
    </div>

    <div v-if="$slots.footer" class="g-dataview__footer">
      <slot name="footer" />
    </div>

    <GPaginator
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
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GPaginator from '../navigation/GPaginator.vue'
import { applySort } from './dataTableSort'
import { clampFirst, paginateSlice } from './listUtils'
import type { DataViewProps, PageEvent } from '../types'
import { useDensity } from '../../../composables/useDensity'

const { t } = useI18n()

const props = withDefaults(defineProps<DataViewProps>(), {
  value: null,
  layout: 'list',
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
  sortField: null,
  sortOrder: null,
  lazy: false
})

const { densityStyle, isActive } = useDensity(() => props.density, 'container', 'g-dataview')

const emit = defineEmits<{
  'update:first': [first: number]
  'update:rows': [rows: number]
  page: [event: PageEvent]
}>()

const internalFirst = ref(props.first ?? 0)
const first = computed(() => props.paginator
  ? clampFirst(internalFirst.value, rows.value, totalRecordsComputed.value) : 0)
const rows = ref(props.rows ?? 0)

watch(() => props.first, value => {
  internalFirst.value = value ?? 0
})
watch(() => props.rows, value => {
  rows.value = value ?? 0
})

function onPage(event: PageEvent): void {
  internalFirst.value = event.first
  rows.value = event.rows
  emit('update:first', event.first)
  emit('update:rows', event.rows)
  emit('page', event)
}

const sortedItems = computed(() => {
  const source = props.value ?? []
  if (props.lazy) return source
  return applySort(
    source,
    { sortField: props.sortField ?? null, sortOrder: (props.sortOrder as any) ?? null, multiSortMeta: null },
    {}
  )
})

const pagedItems = computed(() => {
  if (props.lazy || !props.paginator) return sortedItems.value
  return paginateSlice(sortedItems.value, first.value, rows.value)
})

const totalRecordsComputed = computed(() =>
  props.lazy ? (props.totalRecords ?? (props.value ?? []).length) : sortedItems.value.length
)

const lastIndex = computed(() => first.value + pagedItems.value.length - 1)

const layoutClass = computed(() => (props.layout === 'grid' ? 'g-dataview--grid' : 'g-dataview--list'))
const itemsClass = computed(() => (props.layout === 'grid' ? 'g-dataview__items--grid' : 'g-dataview__items--list'))

const showTopPaginator = computed(() => props.paginator && (props.paginatorPosition === 'top' || props.paginatorPosition === 'both'))
const showBottomPaginator = computed(() => props.paginator && (props.paginatorPosition === 'bottom' || props.paginatorPosition === 'both'))
</script>

<style scoped src="./GDataView.styles.css"></style>
