<template>
  <div class="space-y-2">
    <GDataTable
      :value="products"
      data-key="id"
      resizable-columns
      column-resize-mode="expand"
      show-gridlines
      scrollable
      scroll-height="400px"
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('产品', 'Product')">
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold text-white shadow"
              :class="data.tone"
              aria-hidden="true"
            >
              {{ initials(data.name) }}
            </span>
            <span class="font-medium truncate">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">
            {{ data.category }}
          </span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Qty')" data-type="numeric" />
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.price.toFixed(2) }}</span>
        </template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('状态', 'Status')">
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
      {{ t('对齐官方 Expand Mode：column-resize-mode="expand" 让被拖列加宽、相邻列保持宽度，整表随拖拽伸缩；配合 scrollable 超出视口后可横向滚动。', 'Official Expand Mode: column-resize-mode="expand" grows or shrinks the dragged column while neighbors keep their widths, so the whole table widens; paired with scrollable it can exceed the viewport.') }}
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

const products = createProducts(6)

const inventoryEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}
function inventoryLabel(status: InventoryStatus): string {
  return t(INVENTORY_LABEL[status], inventoryEn[status])
}
</script>
