<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">{{ t('尺寸', 'Size') }}</span>
        <div class="flex items-center gap-1">
          <button
            v-for="option in sizeOptions"
            :key="option.en"
            type="button"
            :class="currentSize === option.value ? btnActiveClass : btnClass"
            :aria-pressed="currentSize === option.value ? 'true' : 'false'"
            @click="currentSize = option.value"
          >
            {{ t(option.zh, option.en) }}
          </button>
        </div>
      </div>
      <span class="text-xs text-gray-500">{{ t('当前尺寸', 'Current size') }}：{{ currentSizeLabel }}</span>
    </div>

    <GDataTable
      :value="products"
      data-key="id"
      :size="currentSize"
      row-hover
      :table-style="{ minWidth: '44rem' }"
    >
      <GColumn field="name" :header="t('产品', 'Product')" :style="{ minWidth: '13rem' }">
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
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">
            {{ data.category }}
          </span>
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
      {{ t('对齐官方 Size：size 取 small / 默认 / large 三档，切换按钮实时调整单元格内边距与字号（数据为共享商品工厂）。', 'Official Size: size small / default / large adjusts cell padding and font size in place; data comes from the shared product factory.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
  btnActiveClass,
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

type SizeValue = 'small' | 'large' | undefined
const sizeOptions: { value: SizeValue; zh: string; en: string }[] = [
  { value: 'small', zh: '小', en: 'Small' },
  { value: undefined, zh: '默认', en: 'Normal' },
  { value: 'large', zh: '大', en: 'Large' }
]
const currentSize = ref<SizeValue>(undefined)
const products = createProducts(6)

const inventoryEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}
function inventoryLabel(status: InventoryStatus): string {
  return t(INVENTORY_LABEL[status], inventoryEn[status])
}

const currentSizeLabel = computed(() => {
  const option = sizeOptions.find(item => item.value === currentSize.value)
  return option ? t(option.zh, option.en) : ''
})
</script>
