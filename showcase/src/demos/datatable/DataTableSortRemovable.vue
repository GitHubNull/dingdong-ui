<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm">
        {{ t('当前排序', 'Current sort') }}：<strong>{{ sortSummary }}</strong>
      </span>
      <span class="text-xs text-gray-500">
        {{ t('同一表头点击第 3 次清除排序', 'Third click on the same header clears the sort') }}
      </span>
    </div>

    <GDataTable
      v-model:sort-field="sortField"
      v-model:sort-order="sortOrder"
      :value="products"
      data-key="id"
      removable-sort
      row-hover
      :table-style="{ minWidth: '48rem' }"
    >
      <GColumn field="name" :header="t('产品', 'Product')" sortable :style="{ minWidth: '13rem' }">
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
      <GColumn field="category" :header="t('分类', 'Category')" sortable :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">{{ data.category }}</span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Qty')" sortable data-type="numeric" :style="{ width: '6rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" sortable data-type="numeric" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.price.toFixed(2) }}</span>
        </template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('状态', 'Status')" sortable :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="inventoryBadgeClass[data.inventoryStatus]">
            {{ inventoryLabel(data.inventoryStatus) }}
          </span>
        </template>
      </GColumn>
    </GDataTable>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Removable（排序节）：removable-sort 开启后，同一表头依次为升序 → 降序 → 清除；顶部当前排序文案随 sort-field / sort-order 实时回显。', 'Official Sort Removable: with removable-sort, a header cycles ascending → descending → cleared; the current sort text above mirrors sort-field / sort-order in real time.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { SortOrder } from '../../../../src/components/ui/types/index.ts'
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

const products = createProducts(10)
const sortField = ref<string | null>(null)
const sortOrder = ref<SortOrder | null>(null)

const fieldLabels: Record<string, { zh: string; en: string }> = {
  name: { zh: '产品', en: 'Product' },
  category: { zh: '分类', en: 'Category' },
  quantity: { zh: '数量', en: 'Quantity' },
  price: { zh: '价格', en: 'Price' },
  inventoryStatus: { zh: '状态', en: 'Status' }
}

const sortSummary = computed(() => {
  if (!sortField.value || sortOrder.value === null || sortOrder.value === 0) {
    return t('未排序', 'Not sorted')
  }
  const label = fieldLabels[sortField.value]
  const field = label ? t(label.zh, label.en) : sortField.value
  const direction = sortOrder.value === 1 ? t('升序', 'ascending') : t('降序', 'descending')
  return `${field} ${direction}`
})

const inventoryEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}
function inventoryLabel(status: InventoryStatus): string {
  return t(INVENTORY_LABEL[status], inventoryEn[status])
}
</script>
