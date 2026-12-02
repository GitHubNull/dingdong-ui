<template>
  <div class="space-y-2">
    <p class="text-xs text-gray-500">
      {{ t('翻页、排序或全局过滤后刷新页面，表格会从会话存储恢复上次状态。', 'Change page, sort or filter, then refresh the page: the table restores its last state from session storage.') }}
      {{ lastAction || '' }}
    </p>
    <GDataTable
      :key="resetKey"
      v-model:selection="selection"
      v-model:filters="filters"
      :value="customers"
      data-key="id"
      state-storage="session"
      state-key="dt-state-demo-session"
      paginator
      :rows="5"
      :rows-per-page-options="[5, 10, 20]"
      selection-mode="single"
      :global-filter-fields="globalFilterFields"
      row-hover
      striped-rows
      :table-style="{ minWidth: '54rem' }"
      @state-restore="onStateRestore"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="w-64 max-w-full">
            <GInput
              :model-value="String(filters.global?.value ?? '')"
              :placeholder="t('全局搜索客户/公司/国家/状态', 'Global search name, company, country or status')"
              clearable
              @update:model-value="onGlobalInput"
            />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs text-gray-500">{{ t('stateStorage="session" · stateKey="dt-state-demo-session"', 'stateStorage="session" · stateKey="dt-state-demo-session"') }}</span>
            <button type="button" :class="btnClass" @click="resetState">{{ t('重置会话状态', 'Reset session state') }}</button>
          </div>
        </div>
      </template>
      <GColumn field="name" :header="t('姓名', 'Name')" sortable :style="{ minWidth: '11rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium text-white" :class="data.tone">
              {{ initials(data.name) }}
            </span>
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="company" :header="t('公司', 'Company')" sortable :style="{ minWidth: '9rem' }" />
      <GColumn field="countryName" :header="t('国家', 'Country')" sortable :style="{ minWidth: '8rem' }">
        <template #body="{ data }">
          <span>{{ data.countryName }}</span>
          <span class="ml-1 text-xs text-gray-400">{{ data.countryCode }}</span>
        </template>
      </GColumn>
      <GColumn field="representative" :header="t('代表', 'Representative')" sortable :style="{ minWidth: '10rem' }">
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span class="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-medium text-white" :class="data.tone">
              {{ initials(data.representative) }}
            </span>
            <span>{{ data.representative }}</span>
          </div>
        </template>
      </GColumn>
      <GColumn field="status" :header="t('状态', 'Status')" sortable :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="rounded px-2 py-0.5 text-xs" :class="customerBadgeClass[data.status]">{{ data.status }}</span>
        </template>
      </GColumn>
      <GColumn field="balance" :header="t('余额', 'Balance')" sortable data-type="numeric" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">￥{{ data.balance.toFixed(2) }}</template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Stateful：stateStorage="session" + stateKey 持久化 first/rows/排序/筛选/选择；刷新页面即恢复，「重置会话状态」删除 g-datatable-state-dt-state-demo-session 并重挂载表格。', 'Official Stateful: stateStorage="session" + stateKey persists first/rows/sort/filters/selection; refresh to restore, while Reset removes g-datatable-state-dt-state-demo-session and remounts the table.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import { GInput } from '../../../../src/components/ui/basic/index.ts'
import type { DataTableFilterMeta, StateRestoreEvent } from '../../../../src/components/ui/types/index.ts'
import {
  btnClass,
  createCustomers,
  customerBadgeClass,
  initials,
  type CustomerItem
} from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const STORAGE_KEY = 'g-datatable-state-dt-state-demo-session'
const customers = createCustomers(24)
const globalFilterFields = ['name', 'company', 'countryName', 'representative', 'status']
const emptyFilters = (): DataTableFilterMeta => ({ global: { value: null, matchMode: 'contains' } })

const filters = ref<DataTableFilterMeta>(emptyFilters())
const selection = ref<CustomerItem | null>(null)
const resetKey = ref(0)
const lastAction = ref('')

function onGlobalInput(value: string): void {
  filters.value = { ...emptyFilters(), global: { value: value || null, matchMode: 'contains' } }
}

function onStateRestore(event: StateRestoreEvent): void {
  const state = event.state as { filters?: DataTableFilterMeta; selection?: CustomerItem | null }
  if (state.filters) filters.value = state.filters
  selection.value = state.selection ?? null
  lastAction.value = t('· 已从 sessionStorage 恢复上次状态。', '· Restored the previous state from sessionStorage.')
}

function resetState(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* 存储不可用时忽略 */
  }
  filters.value = emptyFilters()
  selection.value = null
  resetKey.value += 1
  lastAction.value = t('· 已清除会话状态并重置表格。', '· Session state cleared and table reset.')
}
</script>
