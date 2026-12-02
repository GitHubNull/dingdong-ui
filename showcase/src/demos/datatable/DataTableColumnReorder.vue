<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('拖动表头列可调整列顺序（原生 HTML5 拖拽）；下方顺序条会同步更新。', 'Drag a header cell to reorder columns (native HTML5 drag); the order bar below stays in sync.') }}
    </p>
    <div class="flex flex-wrap items-center gap-2 rounded border border-gray-200 bg-gray-50 px-3 py-2">
      <span class="text-xs font-semibold text-gray-600">{{ t('列顺序', 'Column order') }}</span>
      <span v-for="(field, index) in columnOrder" :key="field" class="rounded bg-white px-2 py-0.5 text-xs text-gray-700 shadow-sm">
        {{ index + 1 }}. {{ headerOf(field) }}
      </span>
      <span v-if="lastMessage" class="ml-auto text-xs text-blue-600">{{ lastMessage }}</span>
    </div>
    <GDataTable :value="products" data-key="id" reorderable-columns row-hover @column-reorder="onColumnReorder">
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="h-7 w-7 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">{{ data.category }}</span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" :style="{ minWidth: '6rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.price.toFixed(2) }}</span></template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('库存状态', 'Inventory')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="inventoryBadgeClass[data.inventoryStatus]">{{ INVENTORY_LABEL[data.inventoryStatus] }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Column Reorder：reorderable-columns 开启表头拖拽排序并派发 column-reorder。', 'Official Column Reorder: reorderable-columns enables header drag and emits column-reorder.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { ColumnReorderEvent } from '../../../../src/components/ui/types/index.ts'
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

const products = ref<ProductItem[]>(createProducts(6))

const COLUMN_LABELS: Record<string, { zh: string; en: string }> = {
  name: { zh: '商品', en: 'Product' },
  category: { zh: '分类', en: 'Category' },
  quantity: { zh: '数量', en: 'Quantity' },
  price: { zh: '价格', en: 'Price' },
  inventoryStatus: { zh: '库存状态', en: 'Inventory' }
}

function headerOf(field: string): string {
  const label = COLUMN_LABELS[field]
  return label ? t(label.zh, label.en) : field
}

const columnOrder = ref(['name', 'category', 'quantity', 'price', 'inventoryStatus'])
const lastMessage = ref('')

function onColumnReorder(event: ColumnReorderEvent): void {
  const next = [...columnOrder.value]
  const [moved] = next.splice(event.dragIndex, 1)
  if (!moved) return
  next.splice(event.dropIndex, 0, moved)
  columnOrder.value = next
  const field = String(event.column.field ?? '')
  lastMessage.value = `${headerOf(field)} ${t('从第', 'from')} ${event.dragIndex + 1} ${t('列移动到第', 'to')} ${event.dropIndex + 1} ${t('列', '')}`
}
</script>
