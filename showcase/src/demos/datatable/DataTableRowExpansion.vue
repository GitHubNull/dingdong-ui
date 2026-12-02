<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t(`已展开 ${expandedCount} / ${products.length} 行；点击行首箭头查看地址与订单明细。`, `Expanded ${expandedCount} of ${products.length} rows; use the row toggler for address and order details.`) }}
    </p>
    <GDataTable v-model:expanded-rows="expandedRows" :value="products" data-key="id" row-hover>
      <GColumn expander :style="{ width: '3rem' }" />
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '13rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="h-8 w-8 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
            <div class="flex flex-col">
              <span class="font-medium">{{ data.name }}</span>
              <span class="text-xs text-gray-500">{{ data.code }}</span>
            </div>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">{{ data.category }}</span>
        </template>
      </GColumn>
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.price.toFixed(2) }}</span></template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '5rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
      <template #expansion="{ data }">
        <div class="grid gap-4 bg-gray-50 p-4 text-sm md:grid-cols-2">
          <div class="space-y-2">
            <p class="font-semibold text-gray-800">{{ data.name }} · {{ data.code }}</p>
            <p class="text-xs text-gray-600">{{ data.description }}</p>
            <dl class="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-gray-600">
              <dt>{{ t('收货地址', 'Ship to') }}</dt>
              <dd class="text-right text-gray-800">{{ addressOf(data) }}</dd>
              <dt>{{ t('库存', 'In stock') }}</dt>
              <dd class="text-right text-gray-800">{{ data.quantity }} {{ t('件', 'units') }}</dd>
              <dt>{{ t('上架日期', 'Listed') }}</dt>
              <dd class="text-right text-gray-800">{{ data.date }}</dd>
              <dt>{{ t('评分', 'Rating') }}</dt>
              <dd class="text-right text-gray-800">{{ data.rating }} / 5</dd>
            </dl>
          </div>
          <div class="rounded-md border border-gray-200 bg-white p-3">
            <p class="text-xs font-semibold text-gray-500">{{ t('订单明细', 'Order line') }}</p>
            <div class="mt-2 flex items-center justify-between">
              <span>{{ data.name }} × {{ data.quantity }}</span>
              <span class="font-semibold">￥{{ (data.price * data.quantity).toFixed(2) }}</span>
            </div>
            <p class="mt-1 text-xs text-gray-500">
              {{ t('单价', 'Unit price') }} ￥{{ data.price.toFixed(2) }} · {{ t('合计', 'Total') }} ￥{{ (data.price * data.quantity).toFixed(2) }}
            </p>
          </div>
        </div>
      </template>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Row Expansion：expander 列控制展开，#expansion 插槽渲染行详情。', 'Official Row Expansion: expander column toggles rows, #expansion renders the details.') }}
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

const products = ref<ProductItem[]>(createProducts(6))
const expandedRows = ref<Record<string, boolean>>({})
const expandedCount = computed(() => Object.values(expandedRows.value).filter(Boolean).length)

const STREETS = ['文三路', '古墩路', '天目山路', '教工路']

function addressOf(item: ProductItem): string {
  return `浙江省杭州市西湖区${STREETS[item.id % STREETS.length]} ${100 + item.id} 号`
}
</script>
