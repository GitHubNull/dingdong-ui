<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('已选', 'Selected') }} {{ selected.length }} / {{ products.length }}
    </p>
    <GDataTable
      ref="tableRef"
      v-model:selection="selected"
      :value="products"
      data-key="id"
      selection-mode="multiple"
      export-filename="products"
      row-hover
      :table-style="{ minWidth: '48rem' }"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-medium">{{ t('商品导出', 'Product export') }}</span>
          <div class="flex flex-wrap items-center gap-2">
            <button id="export-all" type="button" :class="btnClass" @click="exportAll">
              {{ t('导出 CSV（全部）', 'Export CSV (all)') }}
            </button>
            <button
              id="export-selected"
              type="button"
              :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
              :disabled="selected.length === 0"
              @click="exportSelected"
            >
              {{ t('导出已选', 'Export selected') }}
            </button>
          </div>
        </div>
      </template>
      <GColumn selection-mode="multiple" :style="{ width: '3rem' }" />
      <GColumn
        field="code"
        :header="t('编码', 'Code')"
        :export-header="t('商品编码', 'Product Code')"
        sortable
        :style="{ width: '7rem' }"
      />
      <GColumn
        field="name"
        :header="t('名称', 'Name')"
        :export-header="t('商品名称', 'Product Name')"
        sortable
        :style="{ minWidth: '13rem' }"
      >
        <template #body="{ data }">
          <div class="flex items-center gap-3">
            <span class="h-8 w-8 shrink-0 rounded-md shadow" :class="data.tone" aria-hidden="true" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">
            {{ data.category }}
          </span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Qty')" data-type="numeric" :style="{ width: '5rem' }" />
      <GColumn field="price" :header="t('价格', 'Price')" sortable data-type="numeric" :style="{ width: '7rem' }">
        <template #body="{ data }">￥{{ data.price.toFixed(2) }}</template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ width: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Export：表头按钮调用 ref.exportCSV() 导出全部行，exportCSV({ selectionOnly: true }) 仅导出勾选行；export-header 自定义 CSV 列头。', 'Official Export: header buttons call ref.exportCSV() for all rows and exportCSV({ selectionOnly: true }) for selected rows; export-header customizes CSV headers.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { btnClass, createProducts, statusBadgeClass, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const products = createProducts(8)
const selected = ref<ProductItem[]>([])
const tableRef = ref<InstanceType<typeof GDataTable> | null>(null)

function exportAll(): void {
  ;(tableRef.value as any)?.exportCSV?.()
}

function exportSelected(): void {
  ;(tableRef.value as any)?.exportCSV?.({ selectionOnly: true })
}
</script>
