<template>
  <GDataTable
    v-model:filters="menuFilters"
    :value="products.slice(0, 8)"
    data-key="id"
    filter-display="menu"
    row-hover
  >
    <GColumn field="name" header="名称" :show-filter-menu="false" />
    <GColumn field="category" header="分类" :show-filter-menu="false" />
    <GColumn field="price" header="价格" data-type="numeric" filter-match-mode="gte" />
  </GDataTable>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { DataTableFilterMeta } from '../../../../src/components/ui/types/index.ts'
import { createProducts, type ProductItem } from '../shared/data'

const products = ref<ProductItem[]>(createProducts(50))
const menuFilters = ref<DataTableFilterMeta>({})
</script>
