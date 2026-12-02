<template>
  <div class="space-y-2">
    <GDataTable
      :value="customers"
      data-key="id"
      resizable-columns
      show-gridlines
      scrollable
      scroll-height="220px"
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumn field="name" :header="t('姓名', 'Name')">
        <template #body="{ data }">
          <span class="font-medium">{{ data.name }}</span>
        </template>
      </GColumn>
      <GColumn field="countryName" :header="t('国家', 'Country')" />
      <GColumn field="company" :header="t('公司', 'Company')" />
      <GColumn field="representative" :header="t('代表', 'Representative')" />
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Scrollable（列宽）：resizable-columns + scrollable + scroll-height="220px"，表头与列宽拖拽手柄随滚动容器保持对齐，可纵向滚动并实时调整列宽。', 'Official Scrollable (resizing): resizable-columns + scrollable + scroll-height="220px" keeps headers and resize handles aligned inside the scroll viewport, with vertical scrolling and live column resizing.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { createCustomers } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customers = createCustomers(15)
</script>
