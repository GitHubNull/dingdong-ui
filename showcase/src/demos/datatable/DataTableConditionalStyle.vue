<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-600">
      <span class="font-semibold">{{ t('图例', 'Legend') }}</span>
      <span class="inline-flex items-center gap-1"><span class="h-3 w-3 rounded bg-red-100 ring-1 ring-red-200" />{{ t('缺货行（row-class）', 'Out of stock row (row-class)') }}</span>
      <span class="inline-flex items-center gap-1"><span class="h-3 w-3 rounded bg-amber-100 ring-1 ring-amber-200" />{{ t('库存紧张行', 'Low stock row') }}</span>
      <span class="inline-flex items-center gap-1 font-bold italic">{{ t('数量为 0 加粗斜体（row-style）', 'Zero quantity is bold italic (row-style)') }}</span>
    </div>
    <GDataTable :value="rows" data-key="id" :row-class="rowClass" :row-style="rowStyle" row-hover show-gridlines>
      <GColumn field="code" :header="t('编码', 'Code')" :style="{ minWidth: '6rem' }" />
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="h-7 w-7 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.price.toFixed(2) }}</span></template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs font-medium" :class="QUANTITY_CLASS[quantityTone(data.quantity)]">{{ data.quantity }}</span>
        </template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('库存状态', 'Inventory')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="inventoryBadgeClass[data.inventoryStatus]">{{ INVENTORY_LABEL[data.inventoryStatus] }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Conditional Style：row-class 按库存状态上色，row-style 按数量加粗斜体。', 'Official Conditional Style: row-class colours rows by inventory status, row-style bolds zero quantities.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
  createProducts,
  inventoryBadgeClass,
  INVENTORY_LABEL,
  type ProductItem
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const rows = computed<ProductItem[]>(() =>
  createProducts(10).map((item) => ({
    ...item,
    inventoryStatus: item.quantity === 0 ? 'OUTOFSTOCK' : item.quantity < 50 ? 'LOWSTOCK' : 'INSTOCK'
  }))
)

const ROW_CLASS: Record<ProductItem['inventoryStatus'], string | undefined> = {
  INSTOCK: undefined,
  LOWSTOCK: 'bg-amber-50',
  OUTOFSTOCK: 'bg-red-50 text-red-900'
}

function rowClass(data: ProductItem): string | undefined {
  return ROW_CLASS[data.inventoryStatus]
}

function rowStyle(data: ProductItem): Record<string, string> | undefined {
  return data.quantity === 0 ? { fontWeight: 'bold', fontStyle: 'italic' } : undefined
}

const QUANTITY_CLASS = {
  out: 'bg-red-100 text-red-800',
  low: 'bg-amber-100 text-amber-800',
  ok: 'bg-green-100 text-green-800'
}

function quantityTone(quantity: number): keyof typeof QUANTITY_CLASS {
  if (quantity === 0) return 'out'
  if (quantity < 50) return 'low'
  return 'ok'
}
</script>
