<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="text-sm font-medium">{{ t('事件日志（最近 5 条）', 'Event log (latest 5)') }}</span>
      <div class="flex items-center gap-2">
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!selected.length"
          @click="clearSelection"
        >
          {{ t('清空选择', 'Clear selection') }}
        </button>
        <button
          type="button"
          :class="[btnClass, 'disabled:cursor-not-allowed disabled:opacity-50']"
          :disabled="!logs.length"
          @click="clearLogs"
        >
          {{ t('清空日志', 'Clear log') }}
        </button>
      </div>
    </div>

    <GDataTable
      v-model:selection="selected"
      :value="products"
      data-key="id"
      selection-mode="multiple"
      row-hover
      :table-style="{ minWidth: '40rem' }"
      @row-select="onRowSelect"
      @row-unselect="onRowUnselect"
      @select-all-change="onSelectAllChange"
      @selection-change="onSelectionChange"
    >
      <GColumn selection-mode="multiple" :style="{ width: '3rem' }" />
      <GColumn field="code" :header="t('编号', 'Code')" :style="{ minWidth: '7rem' }" />
      <GColumn field="name" :header="t('姓名', 'Name')" :style="{ minWidth: '11rem' }" />
      <GColumn field="category" :header="t('分类', 'Category')" :style="{ minWidth: '7rem' }">
        <template #body="{ data }">
          <span class="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600">{{ data.category }}</span>
        </template>
      </GColumn>
      <GColumn field="quantity" :header="t('数量', 'Quantity')" data-type="numeric" :style="{ width: '6rem' }" />
    </GDataTable>

    <div class="min-h-[6.5rem] space-y-1 rounded-md border border-gray-200 bg-gray-50 p-2">
      <p v-if="!logs.length" class="text-xs text-gray-500">
        {{ t('尚无事件：点击行、行复选框或表头全选试试。', 'No events yet: try clicking a row, a row checkbox or the header select-all.') }}
      </p>
      <p v-for="entry in logs" :key="entry.id" class="flex flex-wrap items-baseline gap-x-2 text-xs">
        <span class="w-6 shrink-0 text-gray-400">#{{ entry.id }}</span>
        <span class="font-mono font-semibold" :class="eventColors[entry.event]">{{ entry.event }}</span>
        <span class="text-gray-600">{{ entry.detail }}</span>
      </p>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Events：监听 row-select / row-unselect / select-all-change / selection-change（行点击、复选框与表头全选都会触发）。官方用 Toast 提示，本示例改为最近 5 条日志回显。', 'Official Events: listens to row-select / row-unselect / select-all-change / selection-change, fired by row clicks, checkboxes and the header select-all. Official shows toasts; this demo echoes the latest 5 log entries.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { RowSelectEvent } from '../../../../src/components/ui/types/index.ts'
import { btnClass, createProducts, type ProductItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface LogEntry {
  id: number
  event: string
  detail: string
}

const products = createProducts(6)
const selected = ref<ProductItem[]>([])
const logs = ref<LogEntry[]>([])
let seq = 0

const eventColors: Record<string, string> = {
  'row-select': 'text-green-700',
  'row-unselect': 'text-amber-700',
  'select-all-change': 'text-blue-700',
  'selection-change': 'text-violet-700'
}

function pushLog(event: string, detail: string): void {
  seq += 1
  logs.value = [{ id: seq, event, detail }, ...logs.value].slice(0, 5)
}

function onRowSelect(event: RowSelectEvent): void {
  pushLog('row-select', `${event.data?.name ?? ''} · type=${event.type}`)
}

function onRowUnselect(event: RowSelectEvent): void {
  pushLog('row-unselect', `${event.data?.name ?? ''} · type=${event.type}`)
}

function onSelectAllChange(event: { checked: boolean }): void {
  pushLog('select-all-change', `checked=${event.checked}`)
}

function onSelectionChange(selection: unknown): void {
  const count = Array.isArray(selection) ? selection.length : selection ? 1 : 0
  pushLog('selection-change', t(`已选 ${count} 条`, `selection size ${count}`))
}

function clearSelection(): void {
  selected.value = []
}

function clearLogs(): void {
  logs.value = []
  seq = 0
}
</script>
