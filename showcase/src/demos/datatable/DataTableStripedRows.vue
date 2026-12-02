<template>
  <div class="space-y-2">
    <GDataTable :value="customers" data-key="id" striped-rows row-hover :table-style="{ minWidth: '48rem' }">
      <GColumn field="name" :header="t('姓名', 'Name')" :style="{ minWidth: '9rem' }">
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
      <GColumn field="representative" :header="t('代表', 'Representative')" :style="{ minWidth: '8rem' }">
        <template #body="{ data }">
          <span class="text-sm">{{ data.representative }}</span>
        </template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="customerBadgeClass[data.status]">
            {{ customerLabel(data.status) }}
          </span>
        </template>
      </GColumn>
      <GColumn field="balance" :header="t('余额', 'Balance')" data-type="numeric" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="font-semibold">¥{{ data.balance.toLocaleString() }}</span>
        </template>
      </GColumn>
    </GDataTable>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Striped Rows：striped-rows 为交替行添加底色，配合 row-hover 悬停高亮（数据为共享客户工厂）。', 'Official Striped Rows: striped-rows shades alternating rows; pair with row-hover for hover feedback (shared customer data).') }}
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
