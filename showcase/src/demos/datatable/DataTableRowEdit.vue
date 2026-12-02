<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('点击行末铅笔进入整行编辑，√ 保存，× 取消；草稿按 data-key 存放在 rowEditCopies 中，保存后才写回数据。', 'Click the pencil to edit the whole row, check to save, cross to cancel. Drafts are kept per data-key and only written back on save.') }}
    </p>
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t(`编辑中 ${editingKeys.length} 行`, `${editingKeys.length} row(s) editing`) }}</span>
      <span v-if="lastMessage" class="text-blue-600">{{ lastMessage }}</span>
    </div>
    <GDataTable
      :value="products"
      data-key="id"
      edit-mode="row"
      :editing-rows="editingRowsModel"
      row-hover
      @update:editing-rows="onEditingRowsChange"
      @row-edit-save="onRowEditSave"
      @row-edit-cancel="onRowEditCancel"
    >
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
        <template #editor="{ data, field }">
          <input v-model="data[field]" autofocus :class="inputClass" class="w-full" />
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">{{ data.category }}</span>
        </template>
        <template #editor="{ data, field }">
          <input v-model="data[field]" :class="inputClass" class="w-full" />
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">{{ data.quantity }}</template>
        <template #editor="{ data, field }">
          <input v-model.number="data[field]" type="number" min="0" step="1" :class="inputClass" class="w-20" />
        </template>
      </GColumn>
      <GColumn field="price" :header="t('价格', 'Price')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ Number(data.price).toFixed(2) }}</span></template>
        <template #editor="{ data, field }">
          <input v-model.number="data[field]" type="number" min="0" step="0.01" :class="inputClass" class="w-24" />
        </template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
        <template #editor="{ data, field }">
          <select v-model="data[field]" :class="inputClass" class="w-full bg-white">
            <option v-for="option in STATUS_OPTIONS" :key="option" :value="option">{{ option }}</option>
          </select>
        </template>
      </GColumn>
      <GColumn row-editor :style="{ width: '7rem' }" body-style="text-align: center" />
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Row Editing：edit-mode="row"、rowEditor 列与 row-edit-save / row-edit-cancel 事件。', 'Official Row Editing: edit-mode="row", a rowEditor column and row-edit-save / row-edit-cancel events.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { RowEditCancelEvent, RowEditSaveEvent } from '../../../../src/components/ui/types/index.ts'
import { createProducts, inputClass, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const STATUS_OPTIONS = ['在售', '缺货', '停产']

const products = ref<ProductItem[]>(createProducts(6))
const editingKeys = ref<string[]>([])
const lastMessage = ref('')

const editingRowsModel = computed<Record<string, boolean>>(() =>
  Object.fromEntries(editingKeys.value.map((key) => [key, true]))
)

function onEditingRowsChange(keys: string[]): void {
  editingKeys.value = Array.isArray(keys) ? keys.map(String) : []
}

function onRowEditSave(event: RowEditSaveEvent): void {
  const newData = event.newData as ProductItem
  products.value = products.value.map((item) => (item.id === newData.id ? { ...newData } : item))
  lastMessage.value = `#${newData.id} ${t('已保存', 'saved')}`
}

function onRowEditCancel(event: RowEditCancelEvent): void {
  lastMessage.value = `#${event.data.id} ${t('已取消编辑', 'edit cancelled')}`
}
</script>
