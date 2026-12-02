<template>
  <div class="space-y-2">
    <GDataTable
      :value="customers"
      data-key="id"
      scrollable
      scroll-height="400px"
      :table-style="{ minWidth: '108rem' }"
      row-hover
    >
      <GColumn field="id" :header="t('编号', 'Id')" frozen :style="{ width: '70px' }">
        <template #body="{ data }">
          <span class="text-xs text-gray-500 tabular-nums">#{{ data.id }}</span>
        </template>
      </GColumn>
      <GColumn field="name" :header="t('姓名', 'Name')" frozen :style="{ width: '170px' }">
        <template #body="{ data }">
          <span class="font-semibold">{{ data.name }}</span>
        </template>
      </GColumn>
      <GColumn :header="t('国家', 'Country')" frozen :style="{ width: '150px' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="inline-flex h-5 min-w-7 items-center justify-center rounded bg-gray-100 px-1 text-[10px] font-bold text-gray-600">
              {{ data.countryCode }}
            </span>
            <span>{{ data.countryName }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="company" :header="t('公司', 'Company')" :style="{ minWidth: '12rem' }" />
      <GColumn field="representative" :header="t('代表', 'Representative')" :style="{ minWidth: '10rem' }" />
      <GColumn field="date" :header="t('日期', 'Date')" :style="{ minWidth: '10rem' }" />
      <GColumn field="activity" :header="t('活跃度', 'Activity')" :style="{ minWidth: '8rem' }">
        <template #body="{ data }">{{ data.activity }}%</template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '8rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="customerBadgeClass[data.status]">
            {{ customerLabel(data.status) }}
          </span>
        </template>
      </GColumn>
      <GColumn
        field="balance"
        :header="t('余额', 'Balance')"
        data-type="numeric"
        frozen
        align-frozen="right"
        :style="{ width: '160px' }"
      >
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.balance.toLocaleString() }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Frozen Columns Multiple：编号 / 姓名 / 国家三列左侧冻结并带显式像素宽度，余额列 align-frozen="right" 冻结在右侧，中间列横向滚动。', 'Official Frozen Columns Multiple: Id / Name / Country freeze on the left with explicit pixel widths, Balance is pinned to the right via align-frozen="right", and the middle columns scroll horizontally.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
  createCustomers,
  CUSTOMER_STATUS_LABEL,
  customerBadgeClass,
  type CustomerStatus
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customers = createCustomers(20)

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
