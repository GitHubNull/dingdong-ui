<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('点击带编辑器的单元格进入编辑；Enter / 失焦保存，Esc 取消。数量须为非负整数，价格须为非负数。', 'Click an editable cell to start; Enter / blur commits, Esc cancels. Quantity must be a non-negative integer and price a non-negative number.') }}
    </p>
    <p v-if="lastEdit" class="text-xs text-blue-600">{{ lastEdit }}</p>
    <GDataTable :value="products" data-key="id" edit-mode="cell" row-hover @cell-edit-complete="onCellEditComplete" @cell-edit-cancel="onCellEditCancel">
      <GColumn field="id" :header="t('编号', 'Id')" :style="{ width: '4rem' }" />
      <GColumn field="name" :header="t('商品', 'Product')" :style="{ minWidth: '11rem' }">
        <template #body="{ data }"><span class="font-medium">{{ data.name }}</span></template>
        <template #editor="{ data, field }">
          <input v-model="data[field]" autofocus :class="inputClass" class="w-full" />
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">{{ data.category }}</span>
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
      {{ t('对齐官方 Cell Editing：edit-mode="cell" 配合 GColumn #editor 插槽。', 'Official Cell Editing: edit-mode="cell" with GColumn #editor slots.') }}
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
const lastEdit = ref('')

function toNumber(value: unknown): number | null {
  if (value === '' || value == null) return null
  const num = typeof value === 'number' ? value : Number(String(value).trim())
  return Number.isFinite(num) ? num : null
}

function isNonNegativeNumber(value: unknown): boolean {
  const num = toNumber(value)
  return num !== null && num >= 0
}

function isNonNegativeInteger(value: unknown): boolean {
  const num = toNumber(value)
  return num !== null && Number.isInteger(num) && num >= 0
}

function onCellEditComplete(event: CellEditCompleteEvent): void {
  const { data, field, newValue, previousValue } = event
  if (field === 'quantity' && !isNonNegativeInteger(newValue)) {
    data[field] = previousValue
    lastEdit.value = `#${data.id} ${field}：需为非负整数，已还原`
    return
  }
  if (field === 'price' && !isNonNegativeNumber(newValue)) {
    data[field] = previousValue
    lastEdit.value = `#${data.id} ${field}：需为非负数，已还原`
    return
  }
  if (field === 'name' && String(newValue ?? '').trim() === '') {
    data[field] = previousValue
    lastEdit.value = `#${data.id} ${field}：名称不能为空，已还原`
    return
  }
  lastEdit.value = `#${data.id} ${field}：${String(previousValue)} → ${String(newValue)}`
}

function onCellEditCancel(event: CellEditCancelEvent): void {
  lastEdit.value = `#${event.data.id} ${event.field}：已取消（Esc）`
}
</script>
