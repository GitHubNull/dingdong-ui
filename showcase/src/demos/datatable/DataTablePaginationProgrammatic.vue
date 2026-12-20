<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex items-center gap-1">
        <button
          type="button"
          :class="[btnClass, 'inline-flex items-center disabled:cursor-not-allowed disabled:opacity-40']"
          :disabled="isFirstPage"
          :aria-label="t('第一页', 'First page')"
          @click="goFirst"
        >
          <DdChevronDoubleLeft size="16" />
        </button>
        <button
          type="button"
          :class="[btnClass, 'inline-flex items-center disabled:cursor-not-allowed disabled:opacity-40']"
          :disabled="isFirstPage"
          :aria-label="t('上一页', 'Previous page')"
          @click="prev"
        >
          <DdArrowLeft size="16" />
        </button>
        <button
          type="button"
          :class="[btnClass, 'inline-flex items-center disabled:cursor-not-allowed disabled:opacity-40']"
          :disabled="isLastPage"
          :aria-label="t('下一页', 'Next page')"
          @click="next"
        >
          <DdArrowRight size="16" />
        </button>
        <button
          type="button"
          :class="[btnClass, 'inline-flex items-center disabled:cursor-not-allowed disabled:opacity-40']"
          :disabled="isLastPage"
          :aria-label="t('最后一页', 'Last page')"
          @click="goLast"
        >
          <DdChevronDoubleRight size="16" />
        </button>
      </div>
      <span class="text-xs text-gray-500">{{ infoText }}</span>
    </div>

    <GDataTable
      :value="products"
      data-key="id"
      paginator
      :first="first"
      :rows="rows"
      :rows-per-page-options="[5, 10, 20]"
      paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
      :current-page-report-template="t('显示第 {first} 至 {last} 条，共 {totalRecords} 条', 'Showing {first} to {last} of {totalRecords} entries')"
      :table-style="{ minWidth: '48rem' }"
      row-hover
      @page="onPage"
    >
      <GColumn field="name" :header="t('产品', 'Product')" :style="{ width: '30%' }">
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold text-white shadow"
              :class="data.tone"
              aria-hidden="true"
            >
              {{ initials(data.name) }}
            </span>
            <div class="flex flex-col">
              <span class="font-medium">{{ data.name }}</span>
              <span class="text-xs text-gray-500">{{ data.code }}</span>
            </div>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ width: '18%' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">
            {{ data.category }}
          </span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Qty')" data-type="numeric" :style="{ width: '10%' }" />
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ width: '18%' }">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.price.toFixed(2) }}</span>
        </template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('状态', 'Status')" :style="{ width: '24%' }">
        <template #body="{ data }">
          <span
            class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold"
            :class="inventoryBadgeClass[data.inventoryStatus]"
          >
            {{ inventoryLabel(data.inventoryStatus) }}
          </span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Programmatic：本地 first / rows 通过 :first 驱动分页，首 / 上 / 下 / 末按钮与分页器 @page 双向同步，并显示当前行区间与页码。', 'Official Programmatic: local first / rows drive pagination through :first; first / prev / next / last buttons and the paginator @page stay in sync, with the visible row range and page number.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdArrowLeft, DdArrowRight, DdChevronDoubleLeft, DdChevronDoubleRight } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { PageEvent } from '../../../../src/components/ui/types/index.ts'
import {
  btnClass,
  createProducts,
  INVENTORY_LABEL,
  initials,
  inventoryBadgeClass,
  type InventoryStatus
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = createProducts(30)
const first = ref(0)
const rows = ref(5)

const pageNumber = computed(() => Math.floor(first.value / rows.value) + 1)
const totalPages = computed(() => Math.ceil(products.length / rows.value))
const lastRow = computed(() => Math.min(first.value + rows.value, products.length))
const isFirstPage = computed(() => first.value <= 0)
const isLastPage = computed(() => first.value + rows.value >= products.length)

const infoText = computed(() =>
  t(
    `第 ${first.value + 1}–${lastRow.value} 条，共 ${products.length} 条 · 第 ${pageNumber.value}/${totalPages.value} 页`,
    `Rows ${first.value + 1}–${lastRow.value} of ${products.length} · Page ${pageNumber.value}/${totalPages.value}`
  )
)

function goFirst(): void {
  first.value = 0
}

function prev(): void {
  first.value = Math.max(0, first.value - rows.value)
}

function next(): void {
  if (isLastPage.value) return
  first.value = first.value + rows.value
}

function goLast(): void {
  first.value = Math.max(0, Math.floor((products.length - 1) / rows.value) * rows.value)
}

function onPage(event: PageEvent): void {
  first.value = event.first
  rows.value = event.rows
}

const inventoryEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}
function inventoryLabel(status: InventoryStatus): string {
  return t(INVENTORY_LABEL[status], inventoryEn[status])
}
</script>
