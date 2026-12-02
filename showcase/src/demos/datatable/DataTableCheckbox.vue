<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-medium">{{ t('已选客户', 'Selected customers') }}</span>
        <span
          class="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
          :class="selected.length ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-500'"
        >{{ selected.length }}</span>
        <span v-if="lastAction" class="text-xs text-blue-700">{{ lastAction }}</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected.length"
          @click="emailSelected"
        >
          {{ t('发送邮件', 'Email selected') }}
        </button>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected.length"
          @click="clearSelection"
        >
          {{ t('清除', 'Clear') }}
        </button>
      </div>
    </div>

    <GDataTable
      v-model:selection="selected"
      :value="customers"
      data-key="id"
      selection-mode="multiple"
      row-hover
      :table-style="{ minWidth: '48rem' }"
    >
      <GColumn selection-mode="multiple" :style="{ width: '3rem' }" />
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
      {{ t('对齐官方 Checkbox：GColumn selection-mode="multiple" 渲染行复选框 + 表头全选（仅当前页），已选数量与批量操作联动。组件要求表格同时设置 selection-mode="multiple"，因此行点击也按多选语义响应（普通点击替换，Ctrl/Meta 切换）。', 'Official Checkbox: GColumn selection-mode="multiple" renders row checkboxes plus a header select-all (current page only), with a live count and bulk actions. The table also needs selection-mode="multiple" to enable the column, so row clicks follow the same multiple semantics (plain click replaces, Ctrl/Meta toggles).') }}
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
  CUSTOMER_STATUS_LABEL,
  customerBadgeClass,
  initials,
  type CustomerItem,
  type CustomerStatus
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customers = createCustomers(8)
const selected = ref<CustomerItem[]>([])
const lastAction = ref('')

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

function emailSelected(): void {
  const names = selected.value.map(item => item.name).join('、')
  lastAction.value = t(`将向 ${names} 发送邮件（演示）`, `Email queued for ${selected.value.length} customer(s) (demo)`)
}

function clearSelection(): void {
  selected.value = []
  lastAction.value = t('已清除选择', 'Selection cleared')
}
</script>
