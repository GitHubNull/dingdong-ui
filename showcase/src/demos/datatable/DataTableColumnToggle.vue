<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-3 rounded border border-gray-200 bg-gray-50 px-3 py-2">
      <span class="text-xs font-semibold text-gray-600">{{ t('列显示', 'Columns') }}</span>
      <label v-for="col in allColumns" :key="col.field" class="flex items-center gap-1 text-xs text-gray-700">
        <input
          v-model="visibleFields"
          type="checkbox"
          :value="col.field"
          class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        {{ t(col.zh, col.en) }}
      </label>
      <button type="button" :class="btnClass" class="ml-auto" @click="resetColumns">{{ t('重置', 'Reset') }}</button>
    </div>
    <p class="text-xs text-gray-500">
      {{ t(`已显示 ${visibleFields.length} / ${allColumns.length} 列`, `Showing ${visibleFields.length} of ${allColumns.length} columns`) }}
    </p>
    <GDataTable :value="products" data-key="id" row-hover>
      <GColumn
        v-for="col in allColumns"
        :key="col.field"
        :field="col.field"
        :header="t(col.zh, col.en)"
        :hidden="!visibleFields.includes(col.field)"
      >
        <template #body="{ data }">
          <span v-if="col.field === 'name'" class="flex items-center gap-2">
            <span class="h-7 w-7 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
            <span class="flex flex-col">
              <span class="font-medium">{{ data.name }}</span>
              <span class="text-xs text-gray-500">{{ data.code }}</span>
            </span>
          </span>
          <span v-else-if="col.field === 'category'" class="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">{{ data.category }}</span>
          <span v-else-if="col.field === 'price'" class="font-semibold">￥{{ data.price.toFixed(2) }}</span>
          <span v-else-if="col.field === 'rating'">{{ data.rating }} / 5</span>
          <span v-else-if="col.field === 'inventoryStatus'" class="rounded px-2 py-0.5 text-xs" :class="inventoryBadgeClass[data.inventoryStatus]">
            {{ INVENTORY_LABEL[data.inventoryStatus] }}
          </span>
          <template v-else>{{ data[col.field] }}</template>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Column Toggle：复选框集合直接驱动 GColumn 的 hidden 属性（无需 Popover）。', 'Official Column Toggle: a checkbox set drives GColumn hidden directly (no Popover).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
  btnClass,
  createProducts,
  inventoryBadgeClass,
  INVENTORY_LABEL,
  type ProductItem
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = ref<ProductItem[]>(createProducts(6))

const allColumns = [
  { field: 'name', zh: '商品', en: 'Product' },
  { field: 'category', zh: '分类', en: 'Category' },
  { field: 'quantity', zh: '数量', en: 'Quantity' },
  { field: 'price', zh: '价格', en: 'Price' },
  { field: 'rating', zh: '评分', en: 'Rating' },
  { field: 'inventoryStatus', zh: '库存状态', en: 'Inventory' }
]

const visibleFields = ref<string[]>(allColumns.map((col) => col.field))

function resetColumns(): void {
  visibleFields.value = allColumns.map((col) => col.field)
}
</script>
