<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('拖动行首的手柄图标（默认三横线，可用 row-reorder-icon 或 #rowreordericon 插槽替换为自定义图标）上下移动行；组件只派发 row-reorder，数组重排由演示代码完成。', 'Drag the grip at the row start (default three-bars icon; customize via row-reorder-icon or the #rowreordericon slot) to move rows; the table only emits row-reorder, this demo reorders the array.') }}
    </p>
    <div class="flex flex-wrap items-center justify-between gap-2 rounded border border-gray-200 bg-gray-50 px-3 py-2 text-xs">
      <span class="text-gray-600">{{ t('当前顺序', 'Current order') }}：{{ orderPreview }}</span>
      <span v-if="lastMessage" class="text-blue-600">{{ lastMessage }}</span>
    </div>
    <GDataTable :value="products" data-key="id" row-hover @row-reorder="onRowReorder">
      <GColumn row-reorder :reorderable-column="false" :style="{ width: '3rem' }" body-style="text-align: center" />
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '12rem' }">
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
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.price.toFixed(2) }}</span></template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '5rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Row Reorder：GColumn row-reorder 手柄 + row-reorder 事件内完成本地重排。', 'Official Row Reorder: GColumn row-reorder handle plus a local array update inside row-reorder.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { RowReorderEvent } from '../../../../src/components/ui/types/index.ts'
import { createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = ref<ProductItem[]>(createProducts(8))
const lastMessage = ref('')

const orderPreview = computed(() => {
  const head = products.value.slice(0, 4).map((item) => item.code).join(' → ')
  return products.value.length > 4 ? `${head} → …` : head
})

function onRowReorder(event: RowReorderEvent): void {
  const next = [...products.value]
  const [moved] = next.splice(event.dragIndex, 1)
  if (!moved) return
  next.splice(event.dropIndex, 0, moved)
  products.value = next
  lastMessage.value = `${moved.code} ${t('从第', 'from')} ${event.dragIndex + 1} ${t('行移动到第', 'to')} ${event.dropIndex + 1} ${t('行', '')}`
}
</script>
