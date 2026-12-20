<template>
  <div class="space-y-2">
    <GDataView :value="products" layout="list">
      <template #list="{ items }">
        <div>
          <div
            v-for="(item, index) in items"
            :key="item.id"
            class="flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
            :class="{ 'border-t border-slate-200': index !== 0 }"
          >
            <div class="relative sm:w-40 sm:shrink-0">
              <div
                class="flex h-28 items-center justify-center rounded-md"
                :class="thumbClass(item.id)"
                aria-hidden="true"
              >
                <DdImage size="36" class="text-white/80" />
              </div>
              <span
                class="absolute left-1 top-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                :class="inventoryBadgeClass[item.inventoryStatus]"
              >
                {{ inventoryLabel(item.inventoryStatus) }}
              </span>
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              <span class="text-sm font-medium text-slate-500">{{ categoryLabel(item.category) }}</span>
              <span class="text-lg font-medium text-slate-900">{{ item.name }}</span>
              <span class="line-clamp-1 text-xs text-slate-500">{{ item.description }}</span>
            </div>
            <div class="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
              <span
                class="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-sm font-medium text-slate-900"
                :aria-label="`${item.rating} / 5`"
              >
                {{ item.rating.toFixed(1) }}
                <RiStarFill size="14" class="text-amber-400" />
              </span>
              <span class="text-xl font-semibold text-slate-900">¥{{ item.price.toFixed(2) }}</span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50"
                  :aria-label="t('收藏', 'Add to favorites')"
                >
                  <RiHeartLine size="16" />
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  :disabled="item.inventoryStatus === 'OUTOFSTOCK'"
                >
                  <RiShoppingCartLine size="16" />
                  {{ t('立即购买', 'Buy Now') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #empty>{{ t('暂无商品', 'No products') }}</template>
    </GDataView>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Basic：list 插槽渲染产品行，含渐变缩略块、库存徽标、名称、评分与价格，缺货商品禁用购买按钮。',
          'Official Basic: the list slot renders product rows with gradient thumb, stock badge, name, rating and price; out-of-stock disables Buy Now.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DdImage } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiHeartLine, RiShoppingCartLine, RiStarFill } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GDataView } from '../../../../src/components/ui/display/index.ts'
import { INVENTORY_LABEL, createProducts, inventoryBadgeClass } from '../shared/data'
import type { InventoryStatus } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = createProducts(5)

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

const statusEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}

function inventoryLabel(status: InventoryStatus): string {
  return locale.value === 'zh-CN' ? INVENTORY_LABEL[status] : statusEn[status]
}
</script>
