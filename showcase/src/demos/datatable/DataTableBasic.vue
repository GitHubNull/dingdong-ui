<template>
  <div class="space-y-2">
    <GDataTable :value="products" data-key="id" row-hover>
      <GColumn field="name" :header="t('产品', 'Product')" :style="{ minWidth: '13rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span class="h-12 w-12 shrink-0 rounded-md shadow" :class="data.thumb" aria-hidden="true" />
            <div class="flex flex-col">
              <span class="font-medium">{{ data.name }}</span>
              <span class="text-xs text-gray-500">{{ data.sku }}</span>
            </div>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">
            {{ t(data.categoryZh, data.categoryEn) }}
          </span>
        </template>
      </GColumn>
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ minWidth: '5rem' }">
        <template #body="{ data }">${{ data.price }}</template>
      </GColumn>
      <GColumn field="rating" :header="t('评分', 'Rating')" :style="{ minWidth: '9rem' }">
        <template #body="{ data }">
          <span class="inline-flex items-center gap-0.5" :aria-label="`${data.rating} / 5`">
            <RiStarFill
              v-for="star in 5"
              :key="star"
              size="14"
              :class="star <= data.rating ? 'text-amber-400' : 'text-gray-300'"
            />
          </span>
        </template>
      </GColumn>
      <GColumn field="inventoryStatus" :header="t('状态', 'Status')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="text-xs font-semibold" :class="statusClass(data.inventoryStatus)">
            {{ data.inventoryStatus }}
          </span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic：产品缩略图 + 名称/SKU、类目标签、价格、星级评分与库存状态。', 'Official Basic: thumbnail with name/SKU, category tag, price, star rating and stock status.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RiStarFill } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = [
  { id: 1, name: 'Bamboo Watch', sku: 'f230fh0g3', categoryZh: '配饰', categoryEn: 'Accessories', price: 65, rating: 5, inventoryStatus: 'INSTOCK', thumb: 'bg-gradient-to-br from-amber-300 to-amber-500' },
  { id: 2, name: 'Black Watch', sku: 'nvklal433', categoryZh: '配饰', categoryEn: 'Accessories', price: 72, rating: 4, inventoryStatus: 'INSTOCK', thumb: 'bg-gradient-to-br from-slate-500 to-slate-800' },
  { id: 3, name: 'Blue Band', sku: 'zz21cz3c1', categoryZh: '健身', categoryEn: 'Fitness', price: 79, rating: 3, inventoryStatus: 'LOWSTOCK', thumb: 'bg-gradient-to-br from-sky-300 to-blue-600' },
  { id: 4, name: 'Blue T-Shirt', sku: '244wgerg2', categoryZh: '服饰', categoryEn: 'Clothing', price: 29, rating: 5, inventoryStatus: 'INSTOCK', thumb: 'bg-gradient-to-br from-cyan-300 to-sky-500' },
  { id: 5, name: 'Bracelet', sku: 'h456wer53', categoryZh: '配饰', categoryEn: 'Accessories', price: 15, rating: 4, inventoryStatus: 'INSTOCK', thumb: 'bg-gradient-to-br from-rose-300 to-rose-500' },
  { id: 6, name: 'Brown Purse', sku: 'av2231fwg', categoryZh: '配饰', categoryEn: 'Accessories', price: 120, rating: 4, inventoryStatus: 'OUTOFSTOCK', thumb: 'bg-gradient-to-br from-orange-300 to-amber-700' },
  { id: 7, name: 'Chakra Bracelet', sku: 'bib36pfvm', categoryZh: '配饰', categoryEn: 'Accessories', price: 32, rating: 3, inventoryStatus: 'LOWSTOCK', thumb: 'bg-gradient-to-br from-teal-300 to-emerald-600' },
  { id: 8, name: 'Galaxy Earrings', sku: 'mbvjkgip5', categoryZh: '配饰', categoryEn: 'Accessories', price: 34, rating: 5, inventoryStatus: 'INSTOCK', thumb: 'bg-gradient-to-br from-indigo-300 to-violet-600' }
]

function statusClass(status: string): string {
  if (status === 'INSTOCK') return 'text-green-600'
  if (status === 'LOWSTOCK') return 'text-amber-600'
  return 'text-red-600'
}
</script>
