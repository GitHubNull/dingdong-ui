<template>
  <div class="space-y-2">
    <GDataTable
      :value="products"
      data-key="id"
      :loading="loading"
      row-hover
      :table-style="{ minWidth: '48rem' }"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs text-gray-500">
            {{ loading ? t('正在加载数据…', 'Loading data…') : t('数据已加载，点击刷新模拟网络请求。', 'Loaded. Click refresh to simulate a network request.') }}
          </span>
          <button
            type="button"
            :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
            :disabled="loading"
            @click="refresh"
          >
            {{ t('刷新', 'Refresh') }}
          </button>
        </div>
      </template>
      <GColumn field="id" :header="t('编号', 'Id')" data-type="numeric" :style="{ width: '5rem' }" />
      <GColumn field="code" :header="t('编码', 'Code')" :style="{ width: '7rem' }" />
      <GColumn field="name" :header="t('名称', 'Name')" :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span class="h-8 w-8 shrink-0 rounded-md shadow" :class="data.tone" aria-hidden="true" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" data-type="numeric" :style="{ width: '7rem' }">
        <template #body="{ data }">￥{{ data.price.toFixed(2) }}</template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ width: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Overlay：loading 在表体上渲染遮罩，默认使用 RiLoader4Line；也可用 loading-icon 或 #loading 插槽自定义内容。', 'Official Overlay: loading renders a mask over the table, using RiLoader4Line by default; customize it via loading-icon or the #loading slot.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { btnClass, createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = ref<ProductItem[]>([])
const loading = ref(true)
const generation = ref(0)
let timer: ReturnType<typeof setTimeout> | null = null

function refresh(): void {
  loading.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    generation.value += 1
    products.value = createProducts(6).map(product => ({
      ...product,
      price: product.price + generation.value
    }))
    loading.value = false
  }, 1200)
}

onMounted(refresh)
onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>
