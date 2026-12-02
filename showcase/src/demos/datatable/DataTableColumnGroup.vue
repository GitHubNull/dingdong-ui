<template>
  <div class="space-y-2">
    <GDataTable :value="customers" data-key="id" show-gridlines :table-style="{ minWidth: '50rem' }">
      <GColumnGroup type="header">
        <GRow>
          <GColumn :header="t('个人信息', 'Personal')" colspan="3" header-style="text-align: center" />
          <GColumn :header="t('工作信息', 'Work')" colspan="3" header-style="text-align: center" />
        </GRow>
        <GRow>
          <GColumn field="name" :header="t('姓名', 'Name')" />
          <GColumn field="countryName" :header="t('国家', 'Country')" />
          <GColumn field="date" :header="t('注册日期', 'Date')" />
          <GColumn field="company" :header="t('公司', 'Company')" />
          <GColumn field="representative" :header="t('负责人', 'Representative')" />
          <GColumn field="status" :header="t('状态', 'Status')" />
        </GRow>
      </GColumnGroup>

      <GColumn field="name" :header="t('姓名', 'Name')" :style="{ minWidth: '10rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
              :class="data.tone"
              aria-hidden="true"
            >
              {{ initials(data.name) }}
            </span>
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn :header="t('国家', 'Country')" :style="{ minWidth: '8rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="inline-flex h-5 min-w-7 items-center justify-center rounded bg-gray-100 px-1 text-[10px] font-bold text-gray-600">
              {{ data.countryCode }}
            </span>
            <span>{{ data.countryName }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="date" :header="t('注册日期', 'Date')" :style="{ minWidth: '8rem' }" />
      <GColumn field="company" :header="t('公司', 'Company')" :style="{ minWidth: '9rem' }" />
      <GColumn field="representative" :header="t('负责人', 'Representative')" :style="{ minWidth: '8rem' }" />
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="customerBadgeClass[data.status]">
            {{ customerLabel(data.status) }}
          </span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Column Group Basic：GColumnGroup / GRow 两级表头（个人信息 3 列 + 工作信息 3 列），组内 GColumn 只定义表头单元格，组外 GColumn 渲染表体列。', 'Official Column Group Basic: GColumnGroup / GRow build a two-level header (Personal over 3 columns + Work over 3 columns); grouped GColumn entries define header cells only, while outer GColumn entries render the body columns.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GColumnGroup, GDataTable, GRow } from '../../../../src/components/ui/display/index.ts'
import {
  createCustomers,
  CUSTOMER_STATUS_LABEL,
  customerBadgeClass,
  initials,
  type CustomerStatus
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customers = createCustomers(8)

const statusEn: Record<CustomerStatus, string> = {
  qualified: 'Qualified',
  unqualified: 'Unqualified',
  new: 'New',
  negotiation: 'Negotiation',
  renewal: 'Renewal',
  proposal: 'Proposal'
}
function customerLabel(status: CustomerStatus): string {
  return t(CUSTOMER_STATUS_LABEL[status], statusEn[status])
}
</script>
