<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('最多可锁定 2 行；冻结行置顶展示并整行高亮，通过行尾锁按钮切换。', 'Up to 2 rows can be locked; frozen rows render on top with a full-row highlight and toggle via the lock button at the row end.') }}
    </p>
    <GDataTable
      :value="unlocked"
      :frozen-value="locked"
      data-key="id"
      scrollable
      scroll-height="400px"
      :table-style="{ minWidth: '48rem' }"
      row-hover
    >
      <GColumn field="name" :header="t('姓名', 'Name')" :style="{ minWidth: '11rem' }">
        <template #body="{ data, frozenRow }">
          <div class="flex items-center gap-2">
            <DdLock v-if="frozenRow" size="14" class="shrink-0 text-amber-600" aria-hidden="true" />
            <span :class="frozenRow ? 'font-semibold' : 'font-medium'">{{ data.name }}</span>
            <span
              v-if="frozenRow"
              class="inline-flex rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700"
            >
              {{ t('冻结', 'Frozen') }}
            </span>
          </div>
        </template>
      </GColumn>
      <GColumn :header="t('国家', 'Country')" :style="{ minWidth: '9rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="inline-flex h-5 min-w-7 items-center justify-center rounded bg-gray-100 px-1 text-[10px] font-bold text-gray-600">
              {{ data.countryCode }}
            </span>
            <span>{{ data.countryName }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="representative" :header="t('代表', 'Representative')" :style="{ minWidth: '8rem' }" />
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
      <GColumn :header="t('操作', 'Actions')" :style="{ width: '5rem' }">
        <template #body="{ data, frozenRow, index }">
          <button
            type="button"
            class="inline-flex h-7 w-7 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
            :disabled="!frozenRow && locked.length >= 2"
            :aria-label="frozenRow ? t('解锁该行', 'Unlock row') : t('锁定该行', 'Lock row')"
            @click.stop="toggleLock(data, frozenRow, index)"
          >
            <DdUnlock v-if="frozenRow" size="16" />
            <DdLock v-else size="16" />
          </button>
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Frozen Rows：frozen-value 提供置顶冻结行 + 主数据；#body 插槽的 frozenRow 用于加粗并显示「冻结」标签，冻结行整行高亮且不参与行选择。', 'Official Frozen Rows: frozen-value supplies the pinned rows plus the main data; the frozenRow slot prop bolds the cell and shows the Frozen tag, and frozen rows keep the full-row highlight and stay outside row selection.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdLock, DdUnlock } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import {
  createCustomers,
  CUSTOMER_STATUS_LABEL,
  customerBadgeClass,
  type CustomerItem,
  type CustomerStatus
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const customers = createCustomers(20)
const locked = ref<CustomerItem[]>([customers[0]])
const unlocked = ref<CustomerItem[]>(customers.slice(1))

function toggleLock(data: CustomerItem, frozenRow: boolean, index: number): void {
  if (frozenRow) {
    locked.value = locked.value.filter((_, i) => i !== index)
    unlocked.value = [...unlocked.value, data].sort((a, b) => a.id - b.id)
    return
  }
  if (locked.value.length >= 2) return
  unlocked.value = unlocked.value.filter((_, i) => i !== index)
  locked.value = [...locked.value, data].sort((a, b) => a.id - b.id)
}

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
