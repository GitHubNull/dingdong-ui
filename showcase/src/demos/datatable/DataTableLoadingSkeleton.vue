<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="text-xs text-gray-500">
        {{ loading ? t('正在加载商品列表…', 'Loading products…') : t('加载完成，点击重新加载再次模拟请求。', 'Loaded. Click reload to simulate another request.') }}
      </span>
      <button
        type="button"
        :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
        :disabled="loading"
        @click="refresh"
      >
        {{ t('重新加载', 'Reload') }}
      </button>
    </div>

    <GDataTable
      v-if="!loading"
      :value="products"
      data-key="id"
      row-hover
      :table-style="{ tableLayout: 'fixed', minWidth: '44rem' }"
    >
      <GColumn field="name" :header="t('产品', 'Product')" :style="{ width: '40%' }">
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span class="h-9 w-9 shrink-0 rounded-md shadow" :class="data.tone" aria-hidden="true" />
            <div class="flex flex-col">
              <span class="font-medium">{{ data.name }}</span>
              <span class="text-xs text-gray-500">{{ data.code }}</span>
            </div>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ width: '20%' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">
            {{ data.category }}
          </span>
        </template>
      </GColumn>
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ width: '15%' }">
        <template #body="{ data }">
          <span class="font-semibold">￥{{ data.price.toFixed(2) }}</span>
        </template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ width: '25%' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
    </GDataTable>

    <div v-else class="rounded border border-gray-200 bg-white">
      <table class="w-full table-fixed border-collapse text-sm">
        <thead>
          <tr class="text-left text-gray-700">
            <th class="px-3.5 py-3 text-sm font-medium" style="width: 40%">{{ t('产品', 'Product') }}</th>
            <th class="px-3.5 py-3 text-sm font-medium" style="width: 20%">{{ t('分类', 'Category') }}</th>
            <th class="px-3.5 py-3 text-sm font-medium" style="width: 15%">{{ t('价格', 'Price') }}</th>
            <th class="px-3.5 py-3 text-sm font-medium" style="width: 25%">{{ t('状态', 'Status') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in 6" :key="row">
            <td class="px-3.5 py-2">
              <GSkeleton :avatar="{ size: 'small', shape: 'square' }" :paragraph="{ rows: 2, widths: ['9rem', '5rem'] }" size="small" />
            </td>
            <td class="px-3.5 py-2">
              <GSkeleton :title="false" :paragraph="{ rows: 1, widths: ['5rem'] }" size="small" />
            </td>
            <td class="px-3.5 py-2">
              <GSkeleton :title="false" :paragraph="{ rows: 1, widths: ['3rem'] }" size="small" />
            </td>
            <td class="px-3.5 py-2">
              <GSkeleton :title="false" :paragraph="{ rows: 1, widths: ['6rem'] }" size="small" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Skeleton：加载时 v-if 切换为 6 行 GSkeleton 占位表，列宽 40% / 20% / 15% / 25% 与真实表一致；1.2s 后切换回数据表。', 'Official Skeleton: while loading, v-if swaps in a 6-row GSkeleton placeholder table whose 40% / 20% / 15% / 25% widths match the real table; data returns after 1.2s.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable, GSkeleton } from '../../../../src/components/ui/display/index.ts'
import { btnClass, createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = ref<ProductItem[]>([])
const loading = ref(true)
let timer: ReturnType<typeof setTimeout> | null = null

function refresh(): void {
  loading.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    products.value = createProducts(6)
    loading.value = false
  }, 1200)
}

onMounted(refresh)
onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>
