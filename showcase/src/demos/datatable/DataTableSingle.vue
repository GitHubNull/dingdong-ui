<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      单选模式：点击行选中（官方 Selection / Single），当前选中：{{ selected?.name || '无' }}；
      {{ sortField ? `按 ${sortField} ${sortOrder === 1 ? '升序' : '降序'}` : '未排序' }}
    </p>
    <GDataTable
      v-model:selection="selected"
      v-model:sort-field="sortField"
      v-model:sort-order="sortOrder"
      :value="products"
      data-key="id"
      selection-mode="single"
      removable-sort
      row-hover
      :rows="12"
    >
      <GColumn field="id" header="编号" sortable :style="{ width: '5rem' }" />
      <GColumn field="name" header="名称" sortable :style="{ minWidth: '12rem' }" />
      <GColumn field="category" header="分类" sortable :style="{ minWidth: '8rem' }" />
      <GColumn field="price" header="价格" sortable data-type="numeric" :style="{ minWidth: '8rem' }">
        <template #body="{ data }">￥{{ data.price.toFixed(2) }}</template>
      </GColumn>
    </GDataTable>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { SortOrder } from '../../../../src/components/ui/types/index.ts'
import { createProducts } from '../shared/data'

const products = createProducts(12)
const selected = ref<any>(null)
const sortField = ref<string | null>(null)
const sortOrder = ref<SortOrder | null>(null)
</script>
