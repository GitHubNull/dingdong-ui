<template>
  <div class="space-y-2">
    <GDataView
      :value="products"
      layout="list"
      :sort-field="sortState.field"
      :sort-order="sortState.order"
    >
      <template #header>
        <div class="flex w-full flex-wrap items-center justify-center gap-2">
          <label for="dataview-sorting" class="text-sm text-slate-600">{{ t('排序方式', 'Sort by') }}</label>
          <select id="dataview-sorting" v-model="sortKey" :class="inputClass">
            <option value="">{{ t('默认顺序', 'Default order') }}</option>
            <option value="price-asc">{{ t('价格从低到高', 'Price: Low to High') }}</option>
            <option value="price-desc">{{ t('价格从高到低', 'Price: High to Low') }}</option>
            <option value="name-asc">{{ t('名称 A→Z', 'Name: A→Z') }}</option>
          </select>
        </div>
      </template>
      <template #list="{ items }">
        <div>
          <div
            v-for="(item, index) in items"
            :key="item.id"
            class="flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
            :class="{ 'border-t border-slate-200': index !== 0 }"
          >
            <div class="flex h-24 w-full shrink-0 items-center justify-center rounded-md sm:w-32" :class="thumbClass(item.id)" aria-hidden="true">
              <DdImage size="32" class="text-white/80" />
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              <span class="text-sm font-medium text-slate-500">{{ categoryLabel(item.category) }}</span>
              <span class="text-lg font-medium text-slate-900">{{ item.name }}</span>
              <span class="inline-flex items-center gap-1 text-xs text-slate-500">
                {{ item.rating.toFixed(1) }}
                <RiStarFill size="12" class="text-amber-400" />
              </span>
            </div>
            <span class="shrink-0 text-xl font-semibold text-slate-900">¥{{ item.price.toFixed(2) }}</span>
          </div>
        </div>
      </template>
      <template #empty>{{ t('暂无商品', 'No products') }}</template>
    </GDataView>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Sorting：下拉改变 sortField / sortOrder，内置排序立即重排列表（价格为数值排序，名称为本地化字符串排序）。',
          'Official Sorting: the dropdown drives sortField / sortOrder and the built-in sort reorders the list; price is numeric, name is locale-aware.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdImage } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiStarFill } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GDataView } from '../../../../src/components/ui/display/index.ts'
import { createProducts, inputClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type SortKey = '' | 'price-asc' | 'price-desc' | 'name-asc'

const base = createProducts(8)
// 打乱初始顺序，使价格升序 / 名称排序的效果更直观（数据仍来自 createProducts）
const products = [base[5], base[2], base[7], base[0], base[4], base[1], base[6], base[3]]
const sortKey = ref<SortKey>('')

const sortState = computed<{ field: string | null; order: 1 | -1 | null }>(() => {
  switch (sortKey.value) {
    case 'price-asc':
      return { field: 'price', order: 1 }
    case 'price-desc':
      return { field: 'price', order: -1 }
    case 'name-asc':
      return { field: 'name', order: 1 }
    default:
      return { field: null, order: null }
  }
})

const thumbClasses = [
  'bg-gradient-to-br from-amber-300 to-amber-500',
  'bg-gradient-to-br from-sky-300 to-blue-500',
  'bg-gradient-to-br from-emerald-300 to-emerald-600',
  'bg-gradient-to-br from-rose-300 to-rose-500',
  'bg-gradient-to-br from-violet-300 to-violet-600',
  'bg-gradient-to-br from-slate-400 to-slate-700'
]

function thumbClass(id: number): string {
  return thumbClasses[id % thumbClasses.length] ?? thumbClasses[0]
}

const categoryEn: Record<string, string> = {
  电子产品: 'Electronics',
  家居生活: 'Home & Living',
  办公用品: 'Office',
  服饰配件: 'Fashion'
}

function categoryLabel(category: string): string {
  return locale.value === 'zh-CN' ? category : (categoryEn[category] ?? category)
}
</script>
