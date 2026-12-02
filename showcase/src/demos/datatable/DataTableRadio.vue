<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
      <div class="flex flex-wrap items-center gap-2 text-sm">
        <span class="font-medium">{{ t('发票收件人', 'Invoice recipient') }}：</span>
        <template v-if="selected">
          <span class="text-gray-900">
            <strong>{{ selected.name }}</strong> — {{ selected.company }}
          </span>
        </template>
        <span v-else class="text-gray-500">{{ t('请选择一位客户', 'Pick a customer to assign') }}</span>
        <span v-if="lastAction" class="text-xs text-blue-700">{{ lastAction }}</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected"
          @click="assignInvoice"
        >
          {{ t('确认指派', 'Assign') }}
        </button>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected"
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
      selection-mode="single"
      row-hover
      :table-style="{ minWidth: '48rem' }"
    >
      <GColumn selection-mode="single" :style="{ width: '3rem' }" />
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
      {{ t('对齐官方 Radio：GColumn selection-mode="single" 渲染单选列，选中客户与公司回显在顶部，「确认指派 / 清除」按钮联动。组件要求表格同时设置 selection-mode="single"，点击行同样触发单选。', 'Official Radio: GColumn selection-mode="single" renders a radio column; the selected customer and company echo above with working Assign / Clear buttons. The table also needs selection-mode="single", so clicking a row selects it too.') }}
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
const selected = ref<CustomerItem | null>(null)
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

function assignInvoice(): void {
  const customer = selected.value
  if (!customer) return
  lastAction.value = t(
    `已把发票指派给 ${customer.name}（${customer.company}）`,
    `Invoice assigned to ${customer.name} (${customer.company})`
  )
}

function clearSelection(): void {
  selected.value = null
  lastAction.value = t('已清除收件人', 'Recipient cleared')
}
</script>
