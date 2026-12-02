<template>
  <GDataTable
    :value="bigProducts"
    data-key="id"
    scrollable
    scroll-height="280px"
    :virtual-scroller-options="{ itemSize: 38 }"
    size="small"
    striped-rows
  >
    <GColumn field="id" header="编号" :style="{ width: '6rem' }" />
    <GColumn field="name" header="名称" />
    <GColumn field="category" header="分类" />
    <GColumn field="price" header="价格" />
    <GColumn field="status" header="状态" />
  </GDataTable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { createProducts } from '../shared/data'

const bigProducts = computed(() => createProducts(1000))
</script>
