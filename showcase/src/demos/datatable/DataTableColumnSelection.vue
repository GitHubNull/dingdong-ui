<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('开启 column-selectable 后可整列选中：未配置排序的列左键点列头选整列；配置了排序的列左键仍排序，用 Ctrl/⌘+右键直接选列（或右键菜单事件）。选中列后在任意单元格按住拖动即可整块换列序。', 'With column-selectable, click a non-sortable header to select the column; for sortable columns click still sorts — use Ctrl/Cmd + right-click to select. Drag from any cell in a selected column to reorder the selected block.') }}
    </p>
    <div class="flex flex-wrap items-center gap-2 rounded border border-gray-200 bg-gray-50 px-3 py-2 text-xs">
      <span class="font-semibold text-gray-600">{{ t('已选列', 'Selected columns') }}</span>
      <span v-for="key in selectedColumns" :key="key" class="rounded bg-white px-2 py-0.5 text-gray-700 shadow-sm">
        {{ headerOf(key) }}
      </span>
      <span v-if="selectedColumns.length === 0" class="text-gray-400">{{ t('无', 'None') }}</span>
      <span v-if="lastMessage" class="ml-auto text-blue-600">{{ lastMessage }}</span>
    </div>
    <GDataTable
      v-model:column-selection="selectedColumns"
      :value="products"
      data-key="id"
      row-hover
      column-selectable
      reorderable-columns
      column-select-on-context-menu
      @column-reorder="onColumnReorder"
    >
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="h-7 w-7 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" sortable :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">{{ data.category }}</span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" sortable :style="{ minWidth: '6rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.price.toFixed(2) }}</span></template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('库存状态', 'Inventory')" :style="{ minWidth: '7rem' }" />
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('列排序与左键选整列互斥：排序列的左键归排序；columnSelectOnContextMenu 支持右键直接选列（Ctrl/Meta 多选切换），也可监听 column-contextmenu 配自定义菜单。', 'Sorting and left-click column selection are mutually exclusive: sortable headers keep sorting on click; columnSelectOnContextMenu selects on right-click (Ctrl/Meta toggles multi-select), or listen to column-contextmenu for a custom menu.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { ColumnReorderEvent } from '../../../../src/components/ui/types/index.ts'
import { createProducts, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = ref<ProductItem[]>(createProducts(8))
const selectedColumns = ref<string[]>([])
const lastMessage = ref('')

const COLUMN_LABELS: Record<string, { zh: string; en: string }> = {
  name: { zh: '商品', en: 'Product' },
  category: { zh: '分类', en: 'Category' },
  quantity: { zh: '数量', en: 'Quantity' },
  price: { zh: '价格', en: 'Price' },
  inventoryStatus: { zh: '库存状态', en: 'Inventory' }
}

function headerOf(key: string): string {
  const label = COLUMN_LABELS[key]
  return label ? t(label.zh, label.en) : key
}

function onColumnReorder(event: ColumnReorderEvent): void {
  const field = String(event.column.field ?? '')
  const block = event.mode === 'selection' && event.columnIndexes ? event.columnIndexes.length : 1
  lastMessage.value = event.mode === 'selection'
    ? t(`整块移动 ${block} 列 → 第 ${event.dropIndex + 1} 列`, `Moved ${block} columns → column ${event.dropIndex + 1}`)
    : t(`${headerOf(field)} 从第 ${event.dragIndex + 1} 列移动到第 ${event.dropIndex + 1} 列`, `${headerOf(field)} moved from column ${event.dragIndex + 1} to ${event.dropIndex + 1}`)
}
</script>
