<template>
  <div class="space-y-2">
    <GDataTable
      :value="products"
      data-key="id"
      paginator
      :rows="5"
      :rows-per-page-options="[5, 10, 20]"
      paginator-position="both"
      paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
      :current-page-report-template="t('显示第 {first} 至 {last} 条，共 {totalRecords} 条', 'Showing {first} to {last} of {totalRecords} entries')"
      :table-style="{ minWidth: '48rem' }"
      row-hover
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
      {{ t('对齐官方 Pagination：paginator + rows=5，rows-per-page-options 提供 5 / 10 / 20，paginator-position="both" 上下双分页器，模板包含 RowsPerPageDropdown 与 CurrentPageReport。', 'Official Pagination: paginator + rows=5, rows-per-page-options 5 / 10 / 20, paginator-position="both" renders top and bottom paginators, and the template includes RowsPerPageDropdown and CurrentPageReport.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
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

const products = createProducts(26)

const inventoryEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}
function inventoryLabel(status: InventoryStatus): string {
  return t(INVENTORY_LABEL[status], inventoryEn[status])
}
</script>
