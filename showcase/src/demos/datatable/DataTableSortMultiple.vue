<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span class="text-sm">
        {{ t('排序链', 'Sort chain') }}：<strong>{{ sortChain }}</strong>
      </span>
      <button
        type="button"
        :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
        :disabled="!multiSortMeta.length"
        @click="clearSort"
      >
        {{ t('清除排序', 'Clear sort') }}
      </button>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('依次点击多个表头即可叠加排序，同一表头再次点击切换升 / 降序；表头右侧数字为排序优先级。官方文档以 Ctrl/Cmd 点击追加，本组件实现为点击即追加。', 'Click multiple headers to stack sorts; click the same header again to flip its order. The badge shows the sort priority. The official docs use Ctrl/Cmd-click to add; this component adds on a plain click.') }}
    </p>

    <GDataTable
      v-model:sort-field="sortField"
      v-model:sort-order="sortOrder"
      v-model:multi-sort-meta="multiSortMeta"
      :value="products"
      data-key="id"
      sort-mode="multiple"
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
      <GColumn field="quantity" :header="t('数量', 'Quantity')" sortable data-type="numeric" :style="{ width: '7rem' }" />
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
      {{ t('对齐官方 Sort Multiple：sort-mode="multiple" 时表头显示 1 / 2… 优先级徽标，排序链与清除按钮实时联动（同字段再次点击翻转方向）。', 'Official Sort Multiple: sort-mode="multiple" shows 1 / 2… priority badges on headers, with a live sort chain and working clear button (clicking the same field flips its direction).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { SortMeta, SortOrder } from '../../../../src/components/ui/types/index.ts'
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

const products = createProducts(10)
const sortField = ref<string | null>(null)
const sortOrder = ref<SortOrder | null>(null)
const multiSortMeta = ref<SortMeta[]>([])

const fieldLabels: Record<string, { zh: string; en: string }> = {
  name: { zh: '产品', en: 'Product' },
  category: { zh: '分类', en: 'Category' },
  quantity: { zh: '数量', en: 'Quantity' },
  price: { zh: '价格', en: 'Price' },
  inventoryStatus: { zh: '状态', en: 'Status' }
}

function fieldLabel(field: string | ((data: any) => any)): string {
  if (typeof field !== 'string') return ''
  const label = fieldLabels[field]
  return label ? t(label.zh, label.en) : field
}

const sortChain = computed(() => {
  if (!multiSortMeta.value.length) return t('未排序', 'Not sorted')
  return multiSortMeta.value
    .map((meta, index) => `${index + 1}. ${fieldLabel(meta.field)} ${meta.order === 1 ? '↑' : '↓'}`)
    .join('  →  ')
})

function clearSort(): void {
  multiSortMeta.value = []
  sortField.value = null
  sortOrder.value = null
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
