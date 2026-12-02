<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <label class="flex items-center gap-2 text-sm text-gray-700">
        <span>{{ t('关键字', 'Keyword') }}</span>
        <input
          v-model="globalKeyword"
          :class="inputClass"
          :placeholder="t('搜索姓名 / 国家 / 状态', 'Search name / country / status')"
        />
      </label>
      <span class="text-xs text-gray-500">{{ t(`生效筛选 ${activeFilters} 条`, `${activeFilters} active filter(s)`) }}</span>
    </div>
    <GDataTable
      v-model:filters="filters"
      :value="customers"
      data-key="id"
      filter-display="row"
      :global-filter-fields="['name', 'countryName', 'status']"
      row-hover
    >
      <GColumn field="name" :header="t('客户', 'Name')" filter-match-mode="contains" :style="{ minWidth: '9rem' }">
        <template #body="{ data }"><span class="font-medium">{{ data.name }}</span></template>
        <template #filter="{ filterModel, filterCallback }">
          <input
            v-model="filterModel.value"
            :class="inputClass"
            class="w-full"
            :placeholder="t('搜索姓名…', 'Search name…')"
            @input="filterCallback()"
          />
        </template>
      </GColumn>
      <GColumn field="countryName" :header="t('国家', 'Country')" filter-match-mode="contains" :style="{ minWidth: '8rem' }">
        <template #body="{ data }">{{ data.countryName }}</template>
        <template #filter="{ filterModel, filterCallback }">
          <input
            v-model="filterModel.value"
            :class="inputClass"
            class="w-full"
            :placeholder="t('搜索国家…', 'Search country…')"
            @input="filterCallback()"
          />
        </template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" filter-match-mode="equals" :style="{ minWidth: '8rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="customerBadgeClass[data.status]">{{ CUSTOMER_STATUS_LABEL[data.status] }}</span>
        </template>
        <template #filter="{ filterModel, filterCallback }">
          <select v-model="filterModel.value" :class="inputClass" class="w-full bg-white" @change="filterCallback()">
            <option value="">{{ t('全部状态', 'All statuses') }}</option>
            <option v-for="option in statusOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </template>
      </GColumn>
      <GColumn field="balance" :header="t('余额', 'Balance')" data-type="numeric" filter-match-mode="gte" :style="{ minWidth: '7rem' }">
        <template #body="{ data }"><span class="font-semibold">￥{{ data.balance.toLocaleString() }}</span></template>
      </GColumn>
      <template #empty>{{ t('没有匹配的客户', 'No customers found') }}</template>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Filter Row：filter-display="row"、#filter 插槽 + filterCallback、global-filter-fields 全局过滤。', 'Official Filter Row: filter-display="row", #filter slots with filterCallback and global-filter-fields.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { DataTableFilterMeta } from '../../../../src/components/ui/types/index.ts'
import {
  createCustomers,
  customerBadgeClass,
  CUSTOMER_STATUS_LABEL,
  inputClass,
  type CustomerItem
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customers = ref<CustomerItem[]>(createCustomers(12))

const filters = ref<DataTableFilterMeta>({
  global: { value: null, matchMode: 'contains' }
})

const globalKeyword = computed({
  get: () => String(filters.value.global?.value ?? ''),
  set: (value: string) => {
    filters.value.global = { value: value === '' ? null : value, matchMode: 'contains' }
  }
})

const statusOptions = Object.entries(CUSTOMER_STATUS_LABEL).map(([value, label]) => ({ value, label }))

const activeFilters = computed(() =>
  Object.entries(filters.value).filter(([, meta]) => {
    if (!meta) return false
    const anyMeta = meta as Record<string, unknown>
    if (Array.isArray(anyMeta.constraints)) {
      return (anyMeta.constraints as { value?: unknown }[]).some((item) => item.value !== '' && item.value != null)
    }
    return anyMeta.value !== '' && anyMeta.value != null
  }).length
)
</script>
