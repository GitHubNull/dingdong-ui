<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('数据已按分类排序，row-group-mode="rowspan" 让分类单元格跨行合并；分组字段需连续。', 'Rows are sorted by category; row-group-mode="rowspan" merges the group cells, so group values must be contiguous.') }}
    </p>
    <GDataTable :value="groupedProducts" data-key="id" row-group-mode="rowspan" group-rows-by="category" row-hover show-gridlines>
      <GColumn header="#" :style="{ width: '3rem' }">
        <template #body="{ index }">{{ index + 1 }}</template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '9rem' }">
        <template #body="{ data }">
          <span class="inline-flex items-center gap-2 font-medium text-gray-800">
            <span class="h-2.5 w-2.5 rounded-full" :class="categoryDot[data.category]" aria-hidden="true" />
            {{ data.category }}
          </span>
        </template>
      </GColumn>
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <span class="font-medium">{{ data.name }}</span>
          <span class="ml-2 text-xs text-gray-500">{{ data.code }}</span>
        </template>
      </GColumn>
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.price.toFixed(2) }}</span></template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" :style="{ minWidth: '6rem' }" />
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '5rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 RowSpan：row-group-mode="rowspan" + group-rows-by 合并分组单元格。', 'Official RowSpan: row-group-mode="rowspan" with group-rows-by merges group cells.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const groupedProducts = ref<ProductItem[]>(
  createProducts(24).sort((a, b) => a.category.localeCompare(b.category, 'zh-CN'))
)

const categoryDot: Record<string, string> = {
  电子产品: 'bg-sky-500',
  家居生活: 'bg-emerald-500',
  办公用品: 'bg-amber-500',
  服饰配件: 'bg-rose-500'
}
</script>
