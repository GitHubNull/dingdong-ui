<template>
  <div class="space-y-2">
    <div class="flex h-80 flex-col">
      <GDataTable
        :value="customers"
        data-key="id"
        scrollable
        scroll-height="flex"
        :table-style="{ minWidth: '44rem' }"
        row-hover
      >
        <GColumn field="name" :header="t('姓名', 'Name')">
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
        <GColumn field="countryName" :header="t('国家', 'Country')" />
        <GColumn field="status" :header="t('状态', 'Status')">
          <template #body="{ data }">
            <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" :class="customerBadgeClass[data.status]">
              {{ customerLabel(data.status) }}
            </span>
          </template>
        </GColumn>
        <GColumn field="balance" :header="t('余额', 'Balance')" data-type="numeric">
          <template #body="{ data }">
            <span class="font-semibold">¥{{ data.balance.toLocaleString() }}</span>
          </template>
        </GColumn>
      </GDataTable>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Flexible：外层 h-80（320px）定高 flex 容器 + scroll-height="flex"，表格高度跟随父容器，滚动区吃满剩余空间（E3）——适合可伸缩对话框或分栏布局。', 'Official Flexible: an h-80 (320px) fixed-height flex parent + scroll-height="flex" lets the table follow the parent height and the body fill the remaining space (E3) — useful inside resizable dialogs or split layouts.') }}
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

const customers = createCustomers(30)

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
