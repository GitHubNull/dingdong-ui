<template>
  <div class="space-y-2">
    <GDataView :value="items" :layout="layout">
      <template #header>
        <div class="flex w-full justify-end">
          <div
            class="inline-flex overflow-hidden rounded-md border border-slate-300 bg-white"
            role="group"
            :aria-label="t('布局切换', 'Layout switch')"
          >
            <button
              type="button"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium"
              :class="layout === 'list' ? segmentActiveClass : segmentIdleClass"
              :aria-pressed="layout === 'list'"
              @click="layout = 'list'"
            >
              <DdList size="15" />
              {{ t('列表', 'List') }}
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium"
              :class="layout === 'grid' ? segmentActiveClass : segmentIdleClass"
              :aria-pressed="layout === 'grid'"
              @click="layout = 'grid'"
            >
              <DdLayoutGrid size="15" />
              {{ t('网格', 'Grid') }}
            </button>
          </div>
        </div>
      </template>
      <template #grid="{ items: paged }">
        <div class="grid grid-cols-12 gap-4">
          <div v-for="item in paged" :key="item.id" class="col-span-12 p-2 sm:col-span-6 xl:col-span-4">
            <div class="flex h-full flex-col rounded-md border border-slate-200 bg-white p-6">
              <div class="flex justify-center rounded-md bg-slate-50 p-4">
                <div class="relative w-full max-w-[300px]">
                  <div
                    class="flex h-40 items-center justify-center rounded-md"
                    :class="thumbClass(item.id)"
                    aria-hidden="true"
                  >
                    <DdImage size="40" class="text-white/80" />
                  </div>
                  <span
                    class="absolute left-1 top-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    :class="inventoryBadgeClass[item.inventoryStatus]"
                  >
                    {{ inventoryLabel(item.inventoryStatus) }}
                  </span>
                </div>
              </div>
              <div class="pt-6">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="text-sm font-medium text-slate-500">{{ categoryLabel(item.category) }}</span>
                    <div class="mt-1 text-lg font-medium text-slate-900">{{ item.name }}</div>
                  </div>
                  <span
                    class="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-sm font-medium text-slate-900"
                    :aria-label="`${item.rating} / 5`"
                  >
                    {{ item.rating.toFixed(1) }}
                    <RiStarFill size="14" class="text-amber-400" />
                  </span>
                </div>
                <div class="mt-6 flex flex-col gap-4">
                  <span class="text-2xl font-semibold text-slate-900">¥{{ item.price.toFixed(2) }}</span>
                  <div class="flex gap-2">
                    <button
                      type="button"
                      class="inline-flex flex-auto items-center justify-center gap-1 whitespace-nowrap rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                      :disabled="item.inventoryStatus === 'OUTOFSTOCK'"
                    >
                      <RiShoppingCartLine size="16" />
                      {{ t('立即购买', 'Buy Now') }}
                    </button>
                    <button
                      type="button"
                      class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50"
                      :aria-label="t('收藏', 'Add to favorites')"
                    >
                      <RiHeartLine size="16" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #list="{ items: paged }">
        <div>
          <div
            v-for="(item, index) in paged"
            :key="item.id"
            class="flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
            :class="{ 'border-t border-slate-200': index !== 0 }"
          >
            <div class="flex h-28 w-full shrink-0 items-center justify-center rounded-md sm:w-40" :class="thumbClass(item.id)" aria-hidden="true">
              <DdImage size="36" class="text-white/80" />
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              <span class="text-sm font-medium text-slate-500">{{ categoryLabel(item.category) }}</span>
              <span class="text-lg font-medium text-slate-900">{{ item.name }}</span>
              <span class="line-clamp-1 text-xs text-slate-500">{{ item.description }}</span>
              <span class="inline-flex items-center gap-1 text-xs text-slate-500">
                {{ item.rating.toFixed(1) }}
                <RiStarFill size="12" class="text-amber-400" />
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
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
          '对齐官方 Layout：header 中的分段按钮切换 grid / list 插槽，默认网格；网格轨道由 grid 插槽自行定义。',
          'Official Layout: the segmented header switch swaps grid / list slots, grid is the default; the grid tracks are defined by the grid slot.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdImage, DdLayoutGrid, DdList } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiHeartLine, RiShoppingCartLine, RiStarFill } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GDataView } from '../../../../src/components/ui/display/index.ts'
import { INVENTORY_LABEL, createProducts, inventoryBadgeClass } from '../shared/data'
import type { InventoryStatus } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const items = createProducts(12)
const layout = ref<'grid' | 'list'>('grid')

const segmentActiveClass = 'bg-blue-600 text-white'
const segmentIdleClass = 'bg-white text-slate-600 hover:bg-slate-50'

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
