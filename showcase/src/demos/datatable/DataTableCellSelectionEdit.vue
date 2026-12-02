<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t(`已选择 ${selected.length} 行`, `${selected.length} row(s) selected`) }}</span>
      <span v-if="selected.length">{{ t('当前选择', 'Current') }}：{{ selectedNames }}</span>
    </div>
    <p v-if="lastEdit" class="text-xs text-blue-600">{{ lastEdit }}</p>
    <GDataTable
      v-model:selection="selected"
      :value="products"
      data-key="id"
      selection-mode="multiple"
      edit-mode="cell"
      row-hover
      @cell-edit-complete="onCellEditComplete"
      @cell-edit-cancel="onCellEditCancel"
    >
      <GColumn selection-mode="multiple" :style="{ width: '3rem' }" />
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '12rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="h-7 w-7 shrink-0 rounded-md" :class="data.tone" aria-hidden="true" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
        <template #editor="{ data, field }">
          <input v-model="data[field]" autofocus :class="inputClass" class="w-full" />
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">{{ data.quantity }}</template>
        <template #editor="{ data, field }">
          <input v-model.number="data[field]" type="number" min="0" step="1" autofocus :class="inputClass" class="w-20" />
        </template>
      </GColumn>
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ Number(data.price).toFixed(2) }}</span></template>
        <template #editor="{ data, field }">
          <input v-model.number="data[field]" type="number" min="0" step="0.01" autofocus :class="inputClass" class="w-24" />
        </template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
        <template #editor="{ data, field }">
          <select v-model="data[field]" autofocus :class="inputClass" class="w-full bg-white">
            <option v-for="option in STATUS_OPTIONS" :key="option" :value="option">{{ option }}</option>
          </select>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Cell & Selection：复选框列多选，单元格编辑与选择列并存。', 'Official Cell & Selection: checkbox column with multi-select alongside cell editors.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { CellEditCancelEvent, CellEditCompleteEvent } from '../../../../src/components/ui/types/index.ts'
import { createProducts, inputClass, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const STATUS_OPTIONS = ['在售', '缺货', '停产']

const products = ref<ProductItem[]>(createProducts(6))
const selected = ref<ProductItem[]>([])
const selectedNames = computed(() => selected.value.map((item) => item.name).join('、'))
const lastEdit = ref('')

function onCellEditComplete(event: CellEditCompleteEvent): void {
  lastEdit.value = `#${event.data.id} ${event.field}：${String(event.previousValue)} → ${String(event.newValue)}`
}

function onCellEditCancel(event: CellEditCancelEvent): void {
  lastEdit.value = `#${event.data.id} ${event.field}：已取消（Esc）`
}
</script>
