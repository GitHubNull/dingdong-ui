<template>
  <div class="space-y-2">
    <GDataTable
      v-model:first="first"
      v-model:rows="rows"
      v-model:filters="filters"
      :value="pageRows"
      data-key="id"
      lazy
      paginator
      :total-records="totalRecords"
      :loading="loading"
      :rows-per-page-options="[5, 10, 20]"
      row-hover
      :table-style="{ minWidth: '48rem' }"
      @page="loadPage"
      @sort="onSort"
      @filter="loadPage"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="w-64 max-w-full">
            <GInput
              :model-value="globalQuery"
              :placeholder="t('全局搜索名称/编码/分类', 'Search name, code or category')"
              clearable
              @update:model-value="onGlobalInput"
            />
          </div>
          <span class="text-xs text-gray-500">
            {{ t('共', 'Total') }} {{ totalRecords }} {{ t('条 · 每次翻页/排序/筛选模拟 100ms 网络延迟', 'records · 100ms simulated latency per page/sort/filter') }}
          </span>
        </div>
      </template>
      <GColumn field="id" :header="t('编号', 'Id')" sortable data-type="numeric" :style="{ width: '5rem' }" />
      <GColumn field="code" :header="t('编码', 'Code')" sortable :style="{ width: '7rem' }" />
      <GColumn field="name" :header="t('名称', 'Name')" sortable :style="{ minWidth: '12rem' }" />
      <GColumn field="category" :header="t('分类', 'Category')" sortable :style="{ minWidth: '7rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" sortable data-type="numeric" :style="{ width: '7rem' }">
        <template #body="{ data }">￥{{ data.price.toFixed(2) }}</template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" sortable :style="{ width: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Lazy：lazy + total-records 只渲染当前页切片，@page / @sort / @filter 触发 setTimeout 模拟异步取数，加载期间显示遮罩。', 'Official Lazy: lazy + total-records renders only the current page slice; @page / @sort / @filter trigger a setTimeout-simulated fetch with the overlay shown while loading.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { GInput } from '../../../../src/components/ui/basic/index.ts'
import type { DataTableFilterMeta, SortEvent } from '../../../../src/components/ui/types/index.ts'
import { createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const source = createProducts(50)
const totalRecords = ref(source.length)
const pageRows = ref<ProductItem[]>([])
const first = ref(0)
const rows = ref(5)
const loading = ref(false)
const globalQuery = ref('')
const filters = ref<DataTableFilterMeta>({ global: { value: null, matchMode: 'contains' } })
const sortState = ref<{ field: string | null; order: number }>({ field: null, order: 0 })

let timer: ReturnType<typeof setTimeout> | null = null

function filterSource(): ProductItem[] {
  const query = globalQuery.value.trim().toLowerCase()
  if (!query) return source
  const fields: (keyof ProductItem)[] = ['name', 'code', 'category', 'status']
  return source.filter(row => fields.some(field => String(row[field]).toLowerCase().includes(query)))
}

function sortSource(list: ProductItem[]): ProductItem[] {
  const field = sortState.value.field as keyof ProductItem | null
  const order = sortState.value.order
  if (!field || !order) return list
  return [...list].sort((a, b) => {
    const av = a[field]
    const bv = b[field]
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * order
    return String(av).localeCompare(String(bv), 'zh-CN', { numeric: true }) * order
  })
}

function loadPage(): void {
  if (timer) clearTimeout(timer)
  loading.value = true
  const requestedFirst = first.value
  const requestedRows = rows.value
  timer = setTimeout(() => {
    timer = null
    const filtered = sortSource(filterSource())
    totalRecords.value = filtered.length
    if (requestedFirst >= filtered.length && requestedFirst > 0) {
      first.value = Math.max(0, Math.floor((filtered.length - 1) / requestedRows) * requestedRows)
    }
    pageRows.value = filtered.slice(first.value, first.value + requestedRows)
    loading.value = false
  }, 100)
}

function onGlobalInput(value: string): void {
  globalQuery.value = value
  filters.value = { ...filters.value, global: { value: value || null, matchMode: 'contains' } }
  first.value = 0
  loadPage()
}

function onSort(event: SortEvent): void {
  sortState.value = {
    field: typeof event.sortField === 'string' ? event.sortField : null,
    order: event.sortOrder ?? 0
  }
  loadPage()
}

onMounted(loadPage)
onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>
