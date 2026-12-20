<template>
  <div class="space-y-2">
    <GDataTable
      v-model:filters="filters"
      :value="sales"
      filter-display="row"
      removable-sort
      show-gridlines
      :table-style="{ minWidth: '50rem' }"
    >
      <GColumnGroup type="header">
        <GRow>
          <GColumn :header="t('产品', 'Product')" header-style="text-align: center" />
          <GColumn :header="t('销售额', 'Sales')" colspan="2" header-style="text-align: center" />
          <GColumn :header="t('利润', 'Profits')" colspan="2" header-style="text-align: center" />
        </GRow>
        <GRow>
          <GColumn field="product" :header="t('名称', 'Name')" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <input
                v-model="filterModel.value"
                type="text"
                :class="inputClass"
                class="w-full"
                :placeholder="t('搜索名称', 'Search')"
                :aria-label="t('按名称筛选', 'Filter by name')"
                @input="filterCallback()"
              />
            </template>
          </GColumn>
          <GColumn field="lastYearSales" :header="t('去年', 'Last Year')" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <input
                v-model="filterModel.value"
                type="number"
                min="0"
                :class="inputClass"
                class="w-full"
                placeholder="≥"
                :aria-label="t('去年销售额不低于', 'Last year sales at least')"
                @input="filterCallback()"
              />
            </template>
          </GColumn>
          <GColumn field="thisYearSales" :header="t('今年', 'This Year')" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <input
                v-model="filterModel.value"
                type="number"
                min="0"
                :class="inputClass"
                class="w-full"
                placeholder="≥"
                :aria-label="t('今年销售额不低于', 'This year sales at least')"
                @input="filterCallback()"
              />
            </template>
          </GColumn>
          <GColumn field="lastYearProfit" :header="t('去年', 'Last Year')" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <input
                v-model="filterModel.value"
                type="number"
                min="0"
                :class="inputClass"
                class="w-full"
                placeholder="≥"
                :aria-label="t('去年利润不低于', 'Last year profit at least')"
                @input="filterCallback()"
              />
            </template>
          </GColumn>
          <GColumn field="thisYearProfit" :header="t('今年', 'This Year')" sortable>
            <template #filter="{ filterModel, filterCallback }">
              <input
                v-model="filterModel.value"
                type="number"
                min="0"
                :class="inputClass"
                class="w-full"
                placeholder="≥"
                :aria-label="t('今年利润不低于', 'This year profit at least')"
                @input="filterCallback()"
              />
            </template>
          </GColumn>
        </GRow>
      </GColumnGroup>

      <GColumn field="product" :header="t('名称', 'Name')">
        <template #body="{ data }">
          <span class="font-medium">{{ data.product }}</span>
        </template>
      </GColumn>
      <GColumn field="lastYearSales" :header="t('去年', 'Last Year')">
        <template #body="{ data }">{{ data.lastYearSales }}%</template>
      </GColumn>
      <GColumn field="thisYearSales" :header="t('今年', 'This Year')">
        <template #body="{ data }">
          <div class="inline-flex items-center gap-1">
            <span>{{ data.thisYearSales }}%</span>
            <DdArrowUp v-if="data.thisYearSales >= data.lastYearSales" size="12" class="text-green-500" />
            <DdArrowDown v-else size="12" class="text-red-500" />
          </div>
        </template>
      </GColumn>
      <GColumn field="lastYearProfit" :header="t('去年', 'Last Year')" data-type="numeric">
        <template #body="{ data }">{{ formatCurrency(data.lastYearProfit) }}</template>
      </GColumn>
      <GColumn field="thisYearProfit" :header="t('今年', 'This Year')" data-type="numeric">
        <template #body="{ data }">
          <span
            class="inline-flex rounded-md px-1.5 py-0.5 text-xs font-bold"
            :class="data.thisYearProfit >= data.lastYearProfit ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
          >
            {{ formatCurrency(data.thisYearProfit) }}
          </span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Filter & Sort：多级表头叶子列 sortable + filter-display="row" 行内筛选；filters 使用 { value, matchMode } 约束（product 为 contains、数值列 gte），输入即筛选，表头可三态排序。', 'Official Filter & Sort: grouped leaf columns are sortable with filter-display="row"; the filters model uses { value, matchMode } constraints (contains for product, gte for numeric columns), filtering applies as you type, and headers cycle through three sort states.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdArrowDown, DdArrowUp } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GColumn, GColumnGroup, GDataTable, GRow } from '../../../../src/components/ui/display/index.ts'
import type { DataTableFilterMeta } from '../../../../src/components/ui/types/index.ts'
import { createSalesRows, inputClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const sales = createSalesRows()
const filters = ref<DataTableFilterMeta>({
  product: { value: null, matchMode: 'contains' },
  lastYearSales: { value: null, matchMode: 'gte' },
  thisYearSales: { value: null, matchMode: 'gte' },
  lastYearProfit: { value: null, matchMode: 'gte' },
  thisYearProfit: { value: null, matchMode: 'gte' }
})

function formatCurrency(value: number): string {
  return `¥${value.toLocaleString()}`
}
</script>
