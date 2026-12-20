<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t(`当前 ${rows.length} 条数据`, `${rows.length} row(s)`) }}</span>
      <button type="button" :class="btnClass" :disabled="rows.length === 0" class="disabled:cursor-not-allowed disabled:opacity-50" @click="clearProducts">
        {{ t('清空数据', 'Clear data') }}
      </button>
    </div>
    <GDataTable :value="rows" data-key="id" row-hover>
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="h-7 w-7 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">{{ data.category }}</template>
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
      <template #empty>
        <div class="flex flex-col items-center justify-center gap-2 py-10 text-center">
          <span class="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <DdEmptyBox size="28" aria-hidden="true" />
          </span>
          <p class="text-sm font-semibold text-gray-800">{{ t('还没有商品', 'No products yet') }}</p>
          <p class="text-xs text-gray-500">{{ t('加载示例数据后即可在此查看商品列表。', 'Load the sample data to see products listed here.') }}</p>
          <button type="button" :class="btnClass" @click="loadProducts">{{ t('加载示例商品', 'Add sample products') }}</button>
        </div>
      </template>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Empty State：空数组 + #empty 插槽渲染图标、文案与操作按钮。', 'Official Empty State: empty array with an #empty slot for icon, copy and action.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdEmptyBox } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { btnClass, createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const rows = ref<ProductItem[]>([])

function loadProducts(): void {
  rows.value = createProducts(5)
}

function clearProducts(): void {
  rows.value = []
}
</script>
