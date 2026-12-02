<template>
  <GDataTable
    :value="groupedProducts"
    data-key="id"
    row-group-mode="subheader"
    group-rows-by="category"
    sort-field="category"
    :sort-order="1"
    row-hover
  >
    <template #groupheader="{ value }">
      <span class="font-medium">分类：{{ value }}</span>
    </template>
    <GColumn field="name" header="名称" />
    <GColumn field="price" header="价格" />
    <GColumn field="date" header="日期" />
    <GColumn field="status" header="状态" />
  </GDataTable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { createProducts } from '../shared/data'

const groupedProducts = computed(() =>
  [...createProducts(24)].sort((a, b) => a.category.localeCompare(b.category, 'zh-CN'))
)
</script>
