<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-1.5 text-xs text-gray-600">
        <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">↑</kbd>
        <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">↓</kbd>
        <span>{{ t('移动', 'navigate') }}</span>
        <kbd class="ml-1 rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">Space</kbd>
        <span>/</span>
        <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">Enter</kbd>
        <span>{{ t('切换选中', 'toggle') }}</span>
        <kbd class="ml-1 rounded border border-gray-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">Shift + ↑↓</kbd>
        <span>{{ t('区间', 'range') }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">{{ t('已选', 'Selected') }}</span>
        <span
          class="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
          :class="selected.length ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-500'"
        >{{ selected.length }}</span>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected.length"
          @click="clearSelection"
        >
          {{ t('清除', 'Clear') }}
        </button>
      </div>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('点击任意行或按 Tab 将焦点移入表格（roving tabindex 默认落在第一行），随后可用键盘操作；Home / End 跳到首末行，PageUp / PageDown 按翻页步长移动。', 'Click a row or press Tab to move focus into the table (roving focus starts on the first row), then use the keyboard; Home / End jump to first / last row, PageUp / PageDown move by a page step.') }}
    </p>

    <GDataTable
      v-model:selection="selected"
      :value="products"
      data-key="id"
      selection-mode="multiple"
      :meta-key-selection="true"
      :keyboard-navigation="true"
      row-hover
      :table-style="{ minWidth: '48rem' }"
    >
      <GColumn field="name" :header="t('产品', 'Product')" :style="{ minWidth: '13rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold text-white shadow"
              :class="data.tone"
              aria-hidden="true"
            >
              {{ initials(data.name) }}
            </span>
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">{{ data.category }}</span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Qty')" data-type="numeric" :style="{ width: '6rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.price.toFixed(2) }}</span>
        </template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('状态', 'Status')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="inventoryBadgeClass[data.inventoryStatus]">
            {{ inventoryLabel(data.inventoryStatus) }}
          </span>
        </template>
      </GColumn>
    </GDataTable>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Keyboard：显式开启 keyboard-navigation（默认也为开），selectionMode="multiple" 时 Space/Enter 切换、Shift+↑/↓ 选择区间；区间选择只发一次 selection-change。虚拟滚动表格会自动禁用键盘导航。', 'Official Keyboard: keyboard-navigation is enabled explicitly (on by default); with selectionMode="multiple", Space/Enter toggles and Shift+Up/Down selects a range, emitted as a single selection-change. Keyboard navigation is disabled automatically for virtual scrolling tables.') }}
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
  INVENTORY_LABEL,
  initials,
  inventoryBadgeClass,
  type InventoryStatus,
  type ProductItem
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = createProducts(8)
const selected = ref<ProductItem[]>([])

const inventoryEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}
function inventoryLabel(status: InventoryStatus): string {
  return t(INVENTORY_LABEL[status], inventoryEn[status])
}

function clearSelection(): void {
  selected.value = []
}
</script>
