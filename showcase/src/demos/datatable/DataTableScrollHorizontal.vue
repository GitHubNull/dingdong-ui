<template>
  <div class="space-y-2">
    <GDataTable
      :value="customers"
      data-key="id"
      scrollable
      scroll-height="400px"
      :table-style="{ minWidth: '74rem' }"
      row-hover
    >
      <GColumn field="id" :header="t('编号', 'Id')" :style="{ width: '6rem' }" />
      <GColumn field="name" :header="t('姓名', 'Name')" :style="{ width: '14rem' }">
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
      <GColumn field="company" :header="t('公司', 'Company')" :style="{ width: '14rem' }" />
      <GColumn :header="t('国家', 'Country')" :style="{ width: '13rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="inline-flex h-5 min-w-7 items-center justify-center rounded bg-gray-100 px-1 text-[10px] font-bold text-gray-600">
              {{ data.countryCode }}
            </span>
            <span>{{ data.countryName }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="date" :header="t('日期', 'Date')" :style="{ width: '12rem' }" />
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ width: '11rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="customerBadgeClass[data.status]">
            {{ customerLabel(data.status) }}
          </span>
        </template>
      </GColumn>
      <GColumn field="activity" :header="t('活跃度', 'Activity')" :style="{ width: '9rem' }">
        <template #body="{ data }">{{ data.activity }}%</template>
      </GColumn>
      <GColumn field="representative" :header="t('代表', 'Representative')" :style="{ width: '13rem' }" />
      <GColumn field="balance" :header="t('余额', 'Balance')" data-type="numeric" :style="{ width: '12rem' }">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.balance.toLocaleString() }}</span>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Horizontal：scrollable + 较大的列宽 / table-style min-width="74rem"，合计宽度超出容器时在表格内部横向滚动（官方同时给出 scroll-height，垂直方向也可滚动）。', 'Official Horizontal: scrollable with wide columns / table-style min-width="74rem"; when the combined width exceeds the container the table scrolls horizontally inside its viewport (scroll-height also allows vertical scrolling, as in the official demo).') }}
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
  initials,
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
