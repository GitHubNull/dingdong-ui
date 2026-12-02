<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      已选 {{ selected.length }} 条；最近编辑：{{ lastEdit || '无' }}；右键行可打开上下文菜单。
    </p>
    <GDataTable
      ref="tableRef"
      v-model:selection="selected"
      v-model:expanded-rows="expandedRows"
      v-model:filters="filters"
      filter-display="row"
      v-model:sort-field="sortField"
      v-model:sort-order="sortOrder"
      v-model:context-menu-selection="contextRow"
      :value="products"
      data-key="id"
      selection-mode="multiple"
      edit-mode="cell"
      :rows="10"
      paginator
      :rows-per-page-options="[10, 20, 50]"
      removable-sort
      scrollable
      scroll-height="340px"
      :table-style="{ minWidth: '64rem' }"
      context-menu
      row-hover
      striped-rows
      @row-contextmenu="onRowContextmenu"
      @cell-edit-complete="onCellEditComplete"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-medium">商品列表（50 条）</span>
          <button id="export-csv" type="button" :class="btnClass" @click="exportCsv">导出 CSV</button>
        </div>
      </template>
      <GColumn selection-mode="multiple" :style="{ width: '3rem' }" />
      <GColumn expander :style="{ width: '3rem' }" />
      <GColumn field="id" header="编号" sortable frozen :style="{ width: '4.5rem', minWidth: '4.5rem' }" />
      <GColumn
        field="name"
        header="名称"
        sortable
        frozen
        filter-match-mode="contains"
        :style="{ minWidth: '11rem' }"
      />
      <GColumn field="category" header="分类" sortable filter-match-mode="startsWith" :style="{ minWidth: '8rem' }" />
      <GColumn
        field="price"
        header="价格（点击编辑）"
        sortable
        data-type="numeric"
        filter-match-mode="gte"
        :style="{ minWidth: '9rem' }"
      >
        <template #body="{ data }">￥{{ data.price.toFixed(2) }}</template>
        <template #editor="{ data, field }">
          <input v-model.number="data[field]" type="number" step="0.01" :class="inputClass" class="w-24" />
        </template>
      </GColumn>
      <GColumn field="date" header="日期" sortable :style="{ minWidth: '8rem' }" />
      <GColumn field="status" header="状态" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="statusBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
      <template #expansion="{ data }">
        <div class="bg-gray-50 p-3 text-sm text-gray-700">
          <p class="font-medium">{{ data.name }}（编号 {{ data.id }}）</p>
          <p class="mt-1">{{ data.description }}</p>
          <p class="mt-1 text-gray-500">评分：{{ '★'.repeat(data.rating) }}；上架日期：{{ data.date }}</p>
        </div>
      </template>
    </GDataTable>

    <Teleport to="body">
      <div v-if="menu.visible" class="fixed inset-0 z-[60]" @click="menu.visible = false" @contextmenu.prevent="menu.visible = false">
        <div
          class="absolute w-40 rounded border border-gray-200 bg-white py-1 shadow-lg"
          :style="{ left: `${menu.x}px`, top: `${menu.y}px` }"
        >
          <p class="truncate px-3 py-1 text-xs text-gray-600">{{ menu.row?.name }}</p>
          <button type="button" class="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100" @click="menuAction('查看详情')">
            查看详情
          </button>
          <button type="button" class="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100" @click="menuAction('复制名称')">
            复制名称
          </button>
          <button type="button" class="block w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50" @click="menuAction('删除')">
            删除
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { DataTableFilterMeta, SortOrder } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createProducts, inputClass, statusBadgeClass, type ProductItem } from '../shared/data'

const products = ref<ProductItem[]>(createProducts(50))

const tableRef = ref<InstanceType<typeof GDataTable> | null>(null)
const selected = ref<ProductItem[]>([])
const expandedRows = ref<Record<string, boolean>>({})
const filters = ref<DataTableFilterMeta>({})
const sortField = ref<string | null>(null)
const sortOrder = ref<SortOrder | null>(null)
const contextRow = ref<ProductItem | null>(null)
const lastEdit = ref('')

const menu = ref({ visible: false, x: 0, y: 0, row: null as ProductItem | null })

function exportCsv(): void {
  ;(tableRef.value as any)?.exportCSV?.()
}

function onRowContextmenu(event: { originalEvent?: Event; data: any }): void {
  const original = event.originalEvent as MouseEvent | undefined
  menu.value = {
    visible: true,
    x: Math.min(original?.clientX ?? 0, window.innerWidth - 170),
    y: Math.min(original?.clientY ?? 0, window.innerHeight - 140),
    row: event.data
  }
}

function menuAction(action: string): void {
  lastEdit.value = `右键菜单：${action}「${menu.value.row?.name ?? ''}」`
  menu.value.visible = false
}

function onCellEditComplete(event: { data: any; field: string; newValue: any; previousValue: any }): void {
  lastEdit.value = `#${event.data.id} ${event.field}: ${event.previousValue} → ${event.newValue}`
}
</script>
