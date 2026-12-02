<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('演示表格级 header / footer 插槽，以及列级 header / body / footer 插槽；GDataTable 没有独立 caption 插槽，标题由 #header 承载。', 'Table-level header / footer slots plus column-level header / body / footer slots; GDataTable has no separate caption slot, so the title lives in #header.') }}
    </p>
    <GDataTable :value="products" data-key="id" :size="tableSize" row-hover @row-click="onRowClick">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-gray-800">{{ t('商品清单', 'Product list') }}</p>
            <p class="text-xs text-gray-500">{{ t(`共 ${products.length} 件商品，点击行查看提示。`, `${products.length} products; click a row for a hint.`) }}</p>
          </div>
          <button type="button" :class="btnClass" @click="toggleDensity">
            {{ compact ? t('标准行高', 'Default density') : t('紧凑行高', 'Compact density') }}
          </button>
        </div>
      </template>
      <GColumn field="name" :header="t('商品', 'Product')" sortable :style="{ minWidth: '12rem' }">
        <template #header>
          <span class="font-semibold">{{ t('商品名称', 'Product name') }}</span>
        </template>
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="h-7 w-7 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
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
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.price.toFixed(2) }}</span></template>
        <template #footer>{{ t('列合计', 'Column total') }} ￥{{ priceTotal.toFixed(2) }}</template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" :style="{ minWidth: '6rem' }" />
      <GColumn field="rating" :header="t('评分', 'Rating')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex items-center gap-0.5">
            <RiStarFill
              v-for="star in 5"
              :key="star"
              size="12"
              :class="star <= Math.round(data.rating) ? 'text-amber-400' : 'text-gray-300'"
            />
          </span>
        </template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '5rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
      <template #footer>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <span>{{ t(`表格级 footer 插槽：共 ${products.length} 件商品`, `Table-level footer slot: ${products.length} products`) }}</span>
          <span>{{ t('货值合计', 'Total value') }} ￥{{ totalValue.toFixed(2) }}</span>
        </div>
      </template>
    </GDataTable>
    <p v-if="lastClick" class="text-xs text-blue-600">{{ lastClick }}</p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Template：#header / #footer 表格插槽与列 header / body / footer 插槽。', 'Official Template: #header / #footer table slots and column header / body / footer slots.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RiStarFill } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { btnClass, createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = ref<ProductItem[]>(createProducts(6))
const compact = ref(false)
const tableSize = computed<'small' | undefined>(() => (compact.value ? 'small' : undefined))
const lastClick = ref('')

const priceTotal = computed(() => products.value.reduce((sum, item) => sum + item.price, 0))
const totalValue = computed(() => products.value.reduce((sum, item) => sum + item.price * item.quantity, 0))

function toggleDensity(): void {
  compact.value = !compact.value
}

function onRowClick(event: { data: ProductItem }): void {
  lastClick.value = `${event.data.name} · ${event.data.category} · ￥${event.data.price.toFixed(2)}`
}
</script>
