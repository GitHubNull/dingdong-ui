<template>
  <div class="space-y-2">
    <GDataTable
      :value="products"
      data-key="id"
      resizable-columns
      show-gridlines
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('产品', 'Product')" :style="{ width: '25%' }">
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
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ width: '25%' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">
            {{ data.category }}
          </span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Qty')" data-type="numeric" :style="{ width: '25%' }" />
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ width: '25%' }">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.price.toFixed(2) }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Fit Mode：resizable-columns 默认 fit 模式，拖动列边界时相邻列此消彼长、表格总宽不变；show-gridlines 便于观察列宽变化。', 'Official Fit Mode: resizable-columns in the default fit mode; dragging a column edge trades width with the adjacent column while total table width stays the same, with show-gridlines making the change visible.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { createProducts, initials } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = createProducts(6)
</script>
