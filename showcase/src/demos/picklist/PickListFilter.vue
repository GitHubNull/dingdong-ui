<template>
  <div class="space-y-2">
    <GPickList
      v-model="products"
      data-key="id"
      filter-by="name"
      show-source-filter
      show-target-filter
      :source-filter-placeholder="t('按名称搜索', 'Search by name')"
      :target-filter-placeholder="t('按名称搜索', 'Search by name')"
      scroll-height="20rem"
      breakpoint="1400px"
    >
      <template #option="{ option, selected }">
        <div class="flex flex-wrap p-1 items-center gap-4 w-full">
          <span class="h-12 w-12 shrink-0 rounded" :class="option.thumb" aria-hidden="true" />
          <div class="flex-1 flex flex-col min-w-0">
            <span class="font-medium text-sm">{{ option.name }}</span>
            <span class="text-sm" :class="selected ? 'text-inherit' : 'text-gray-500'">
              {{ t(option.categoryZh, option.categoryEn) }}
            </span>
          </div>
          <span class="font-bold sm:ml-8">${{ option.price }}</span>
        </div>
      </template>
    </GPickList>
    <p class="text-xs text-gray-500 tabular-nums">
      {{ t('左侧', 'Source') }} {{ products[0].length }} · {{ t('右侧', 'Target') }} {{ products[1].length }}
      · {{ t('输入 t-shirt 可看到两侧同时过滤', 'Type t-shirt to filter both sides') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Filter：filterBy 指定 name 字段，两侧过滤框输入即过滤，空结果沿用组件内置提示。', 'Official Filter: filterBy targets the name field; both filter inputs narrow their lists instantly with the built-in empty message.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GPickList } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface Product {
  id: number
  name: string
  categoryZh: string
  categoryEn: string
  price: number
  thumb: string
}

const products = ref<Product[][]>([
  [
    { id: 1, name: 'Bamboo Watch', categoryZh: '配饰', categoryEn: 'Accessories', price: 65, thumb: 'bg-gradient-to-br from-amber-300 to-amber-500' },
    { id: 2, name: 'Black Watch', categoryZh: '配饰', categoryEn: 'Accessories', price: 72, thumb: 'bg-gradient-to-br from-slate-500 to-slate-800' },
    { id: 3, name: 'Blue Band', categoryZh: '健身', categoryEn: 'Fitness', price: 79, thumb: 'bg-gradient-to-br from-sky-300 to-blue-600' },
    { id: 4, name: 'Blue T-Shirt', categoryZh: '服饰', categoryEn: 'Clothing', price: 29, thumb: 'bg-gradient-to-br from-cyan-300 to-sky-500' },
    { id: 5, name: 'Bracelet', categoryZh: '配饰', categoryEn: 'Accessories', price: 15, thumb: 'bg-gradient-to-br from-rose-300 to-rose-500' },
    { id: 6, name: 'Brown Purse', categoryZh: '配饰', categoryEn: 'Accessories', price: 80, thumb: 'bg-gradient-to-br from-orange-300 to-amber-700' },
    { id: 7, name: 'Chakra Bracelet', categoryZh: '配饰', categoryEn: 'Accessories', price: 32, thumb: 'bg-gradient-to-br from-teal-300 to-emerald-600' },
    { id: 8, name: 'Galaxy Earrings', categoryZh: '配饰', categoryEn: 'Accessories', price: 34, thumb: 'bg-gradient-to-br from-indigo-300 to-violet-600' }
  ],
  [
    { id: 9, name: 'Gold Necklace', categoryZh: '配饰', categoryEn: 'Accessories', price: 110, thumb: 'bg-gradient-to-br from-yellow-300 to-amber-600' },
    { id: 10, name: 'Green T-Shirt', categoryZh: '服饰', categoryEn: 'Clothing', price: 24, thumb: 'bg-gradient-to-br from-emerald-300 to-green-600' }
  ]
])
</script>
