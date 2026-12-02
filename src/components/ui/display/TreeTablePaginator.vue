<template>
  <template v-if="$slots.paginatorcontainer">
    <slot name="paginatorcontainer" v-bind="scope" />
  </template>
  <GPaginator
    v-else
    :first="first"
    :rows="rows"
    :total-records="totalRecords"
    :page-link-size="pageLinkSize"
    :rows-per-page-options="rowsPerPageOptions"
    :template="template"
    :current-page-report-template="currentPageReportTemplate"
    :always-show="alwaysShow"
    @page="emit('page', $event)"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import GPaginator from '../navigation/GPaginator.vue'

const props = defineProps<{
  first: number
  rows: number
  totalRecords: number
  pageLinkSize: number
  rowsPerPageOptions?: number[]
  template?: string
  currentPageReportTemplate?: string
  alwaysShow?: boolean
}>()

const emit = defineEmits<{ page: [event: { first: number; rows: number }] }>()

/** 与 PrimeVue #paginatorcontainer 同口径的 scope */
const scope = computed(() => {
  const total = props.totalRecords
  const pageSize = props.rows
  const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1
  const page = pageSize > 0 ? Math.floor(props.first / pageSize) : 0
  return {
    first: props.first,
    last: pageSize > 0 ? Math.min(props.first + pageSize, total) : total,
    page,
    pageCount,
    totalRecords: total,
    prevPageCallback: () => emit('page', { first: Math.max(0, props.first - pageSize), rows: pageSize }),
    nextPageCallback: () => emit('page', { first: props.first + pageSize, rows: pageSize })
  }
})
</script>
