<template>
  <div class="space-y-2">
    <GDataView :value="products" :layout="layout" :aria-busy="loading">
      <template #header>
        <div class="flex w-full flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button type="button" :class="btnClass" :disabled="loading" @click="startLoading">
              {{ loading ? t('加载中…', 'Loading…') : t('重新加载', 'Reload') }}
            </button>
            <span class="text-xs text-slate-500">
              {{ loading ? t('正在加载商品…', 'Loading products…') : t('加载完成', 'Loaded') }}
            </span>
          </div>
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
              <RiListUnordered size="15" />
              {{ t('列表', 'List') }}
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium"
              :class="layout === 'grid' ? segmentActiveClass : segmentIdleClass"
              :aria-pressed="layout === 'grid'"
              @click="layout = 'grid'"
            >
              <RiLayoutGridLine size="15" />
              {{ t('网格', 'Grid') }}
            </button>
          </div>
        </div>
      </template>

      <template #list="{ items }">
        <div v-if="loading">
          <div
            v-for="i in 6"
            :key="i"
            class="p-6"
            :class="{ 'border-t border-slate-200': i !== 1 }"
          >
            <GSkeleton avatar :paragraph="{ rows: 2 }" />
          </div>
        </div>
        <div v-else>
          <div
            v-for="(item, index) in items"
            :key="item.id"
            class="flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
            :class="{ 'border-t border-slate-200': index !== 0 }"
          >
            <div class="flex h-24 w-full shrink-0 items-center justify-center rounded-md sm:w-32" :class="thumbClass(item.id)" aria-hidden="true">
              <RiImageLine size="32" class="text-white/80" />
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              <span class="text-sm font-medium text-slate-500">{{ categoryLabel(item.category) }}</span>
              <span class="text-lg font-medium text-slate-900">{{ item.name }}</span>
              <span class="line-clamp-1 text-xs text-slate-500">{{ item.description }}</span>
            </div>
            <div class="flex items-center gap-3 sm:flex-col sm:items-end">
              <span
                class="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                :class="inventoryBadgeClass[item.inventoryStatus]"
              >
                {{ inventoryLabel(item.inventoryStatus) }}
              </span>
              <span class="text-xl font-semibold text-slate-900">¥{{ item.price.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </template>

      <template #grid="{ items: paged }">
        <div class="grid grid-cols-12 gap-4">
          <template v-if="loading">
            <div v-for="i in 6" :key="i" class="col-span-12 p-2 sm:col-span-6 xl:col-span-4">
              <div class="rounded-md border border-slate-200 bg-white p-4">
                <GSkeleton :paragraph="{ rows: 3 }" />
              </div>
            </div>
          </template>
          <template v-else>
            <div v-for="item in paged" :key="item.id" class="col-span-12 p-2 sm:col-span-6 xl:col-span-4">
              <div class="flex h-full flex-col rounded-md border border-slate-200 bg-white p-6">
                <div class="flex justify-center rounded-md bg-slate-50 p-4">
                  <div class="relative w-full max-w-[300px]">
                    <div
                      class="flex h-36 items-center justify-center rounded-md"
                      :class="thumbClass(item.id)"
                      aria-hidden="true"
                    >
                      <RiImageLine size="36" class="text-white/80" />
                    </div>
                    <span
                      class="absolute left-1 top-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                      :class="inventoryBadgeClass[item.inventoryStatus]"
                    >
                      {{ inventoryLabel(item.inventoryStatus) }}
                    </span>
                  </div>
                </div>
                <div class="flex flex-1 flex-col gap-1 pt-4">
                  <span class="text-sm font-medium text-slate-500">{{ categoryLabel(item.category) }}</span>
                  <span class="text-lg font-medium text-slate-900">{{ item.name }}</span>
                  <span class="mt-auto pt-2 text-xl font-semibold text-slate-900">¥{{ item.price.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </template>
        </div>
      </template>
      <template #empty>{{ t('暂无商品', 'No products') }}</template>
    </GDataView>
    <p class="text-xs text-gray-500">
      {{
        t(
          '对齐官方 Loading：加载期间两个布局插槽分别渲染 Skeleton 占位（列表行 / 网格卡片），完成后切换为真实商品数据。',
          'Official Loading: while loading, both layout slots render skeletons (rows / cards), then switch to real product data.'
        )
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  RiImageLine,
  RiLayoutGridLine,
  RiListUnordered
} from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GDataView, GSkeleton } from '../../../../src/components/ui/display/index.ts'
import { INVENTORY_LABEL, btnClass, createProducts, inventoryBadgeClass } from '../shared/data'
import type { InventoryStatus } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = createProducts(6)
const layout = ref<'grid' | 'list'>('grid')
const loading = ref(true)

const segmentActiveClass = 'bg-blue-600 text-white'
const segmentIdleClass = 'bg-white text-slate-600 hover:bg-slate-50'

let timer: ReturnType<typeof setTimeout> | undefined

function finishLoading(): void {
  loading.value = false
  timer = undefined
}

function startLoading(): void {
  if (timer) clearTimeout(timer)
  loading.value = true
  timer = setTimeout(finishLoading, 1400)
}

onMounted(startLoading)
onUnmounted(() => {
  if (timer) clearTimeout(timer)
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

const statusEn: Record<InventoryStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock'
}

function inventoryLabel(status: InventoryStatus): string {
  return locale.value === 'zh-CN' ? INVENTORY_LABEL[status] : statusEn[status]
}
</script>
