<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
      <span>{{ t(`已展开 ${expandedCount} / ${representatives.length} 个分组`, `${expandedCount} of ${representatives.length} groups expanded`) }}</span>
      <span v-if="lastAction" class="text-blue-600">{{ lastAction }}</span>
    </div>
    <div class="flex flex-wrap gap-2">
      <button type="button" :class="btnClass" @click="expandAll">{{ t('全部展开', 'Expand all') }}</button>
      <button type="button" :class="btnClass" @click="collapseAll">{{ t('全部折叠', 'Collapse all') }}</button>
    </div>
    <GDataTable
      v-model:expanded-row-groups="expandedGroups"
      :value="sortedCustomers"
      data-key="id"
      row-group-mode="subheader"
      group-rows-by="representative"
      expandable-row-groups
      row-hover
      @rowgroup-expand="onGroupExpand"
      @rowgroup-collapse="onGroupCollapse"
    >
      <GColumn field="name" :header="t('客户', 'Name')" :style="{ minWidth: '10rem' }">
        <template #body="{ data }"><span class="font-medium">{{ data.name }}</span></template>
      </GColumn>
      <GColumn field="countryName" :header="t('国家', 'Country')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">{{ data.countryName }}</template>
      </GColumn>
      <GColumn field="company" :header="t('公司', 'Company')" :style="{ minWidth: '10rem' }" />
      <GColumn field="balance" :header="t('余额', 'Balance')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">￥{{ data.balance.toLocaleString() }}</template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '6rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="customerBadgeClass[data.status]">{{ CUSTOMER_STATUS_LABEL[data.status] }}</span>
        </template>
      </GColumn>
      <template #groupheader="{ data, value }">
        <span class="inline-flex items-center gap-2 align-middle">
          <span class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium text-white" :class="data.tone">
            {{ initials(data.representative) }}
          </span>
          <span class="font-medium text-gray-800">{{ value }}</span>
          <span class="text-xs text-gray-500">{{ countOf(value) }} {{ t('位客户', 'customers') }}</span>
        </span>
      </template>
      <template #groupfooter="{ value }">
        <div class="flex w-full justify-end text-xs font-semibold text-gray-600">
          {{ t('本组合计', 'Group total') }}：{{ countOf(value) }} {{ t('位客户', 'customers') }}
        </div>
      </template>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Expandable Row Group：subheader 分组、expandable-row-groups 与受控 expanded-row-groups。', 'Official Expandable Row Group: subheader grouping, expandable-row-groups and controlled expanded-row-groups.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
  btnClass,
  createCustomers,
  customerBadgeClass,
  CUSTOMER_STATUS_LABEL,
  initials,
  type CustomerItem
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)

function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customers = ref<CustomerItem[]>(createCustomers(16))

const sortedCustomers = computed(() =>
  [...customers.value].sort((a, b) => a.representative.localeCompare(b.representative, 'zh-CN'))
)

const representatives = computed(() => [...new Set(sortedCustomers.value.map((item) => item.representative))])

const expandedGroups = ref<Record<string, boolean>>(
  Object.fromEntries(representatives.value.map((name) => [name, true]))
)

const expandedCount = computed(() => representatives.value.filter((name) => expandedGroups.value[name]).length)
const lastAction = ref('')

function countOf(representative: string): number {
  return customers.value.filter((item) => item.representative === representative).length
}

function expandAll(): void {
  expandedGroups.value = Object.fromEntries(representatives.value.map((name) => [name, true]))
  lastAction.value = t('已展开全部分组', 'All groups expanded')
}

function collapseAll(): void {
  expandedGroups.value = {}
  lastAction.value = t('已折叠全部分组', 'All groups collapsed')
}

function onGroupExpand(event: { data: string }): void {
  lastAction.value = `${event.data} ${t('已展开', 'expanded')}`
}

function onGroupCollapse(event: { data: string }): void {
  lastAction.value = `${event.data} ${t('已折叠', 'collapsed')}`
}
</script>
