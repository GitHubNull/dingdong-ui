<template>
  <div class="space-y-2">
    <div class="sm:flex sm:justify-center">
      <GOrderList
        v-model="products"
        v-model:selection="selection"
        data-key="id"
        breakpoint="575px"
        scroll-height="20rem"
        class="w-full sm:max-w-md"
        :list-aria-label="t('商品优先级列表', 'Product priority list')"
      >
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <span>{{ t('商品优先级', 'Product Priority') }}</span>
            <span class="text-xs font-normal text-gray-500 tabular-nums">{{ t('共', 'Total') }} {{ products.length }}</span>
          </div>
        </template>
        <template #option="{ option, index, selected }">
          <div class="flex flex-wrap p-1 items-center gap-4 w-full">
            <span class="w-4 shrink-0 text-right text-xs tabular-nums opacity-60">{{ index + 1 }}</span>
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
      </GOrderList>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('已选', 'Selected') }} {{ selection.length }} · {{ t('序号徽标随重排实时更新；header 插槽放置标题与总数。', 'The index badge updates live while reordering; the header slot holds the title and total.') }}
    </p>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Template：option 插槽自定义商品行（缩略图、名称、类目、价格），header 插槽补充列表头部。', 'Official Template: the option slot customizes product rows (thumbnail, name, category, price); the header slot adds a list header.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GOrderList } from '../../../../src/components/ui/display/index.ts'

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

const products = ref<Product[]>([
  { id: 1, name: 'Bamboo Watch', categoryZh: '配饰', categoryEn: 'Accessories', price: 65, thumb: 'bg-gradient-to-br from-amber-300 to-amber-500' },
  { id: 2, name: 'Black Watch', categoryZh: '配饰', categoryEn: 'Accessories', price: 72, thumb: 'bg-gradient-to-br from-slate-500 to-slate-800' },
  { id: 3, name: 'Blue Band', categoryZh: '健身', categoryEn: 'Fitness', price: 79, thumb: 'bg-gradient-to-br from-sky-300 to-blue-600' },
  { id: 4, name: 'Blue T-Shirt', categoryZh: '服饰', categoryEn: 'Clothing', price: 29, thumb: 'bg-gradient-to-br from-cyan-300 to-sky-500' },
  { id: 5, name: 'Bracelet', categoryZh: '配饰', categoryEn: 'Accessories', price: 15, thumb: 'bg-gradient-to-br from-rose-300 to-rose-500' },
  { id: 6, name: 'Brown Purse', categoryZh: '配饰', categoryEn: 'Accessories', price: 80, thumb: 'bg-gradient-to-br from-orange-300 to-amber-700' },
  { id: 7, name: 'Chakra Bracelet', categoryZh: '配饰', categoryEn: 'Accessories', price: 32, thumb: 'bg-gradient-to-br from-teal-300 to-emerald-600' },
  { id: 8, name: 'Galaxy Earrings', categoryZh: '配饰', categoryEn: 'Accessories', price: 34, thumb: 'bg-gradient-to-br from-indigo-300 to-violet-600' }
])

const selection = ref<Product[]>([])
</script>
