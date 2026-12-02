<template>
  <div class="space-y-3">
    <GTable
      :title="t('服务器监控', 'Server monitors')"
      :columns="columns"
      :data-source="rows"
      :selected-row-keys="selectedKeys"
      row-key="id"
      row-selection
      show-row-number
      :max-height="'340px'"
      :empty-text="t('暂无监控项', 'No monitors')"
      :empty-hint="t('点击「新增一行」补充数据。', 'Click Add row to add data.')"
      @row-click="onRowClick"
      @selection-change="onSelectionChange"
      @sort-change="onSortChange"
    >
      <template #actions>
        <button
          type="button"
          class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50"
          @click="addRow"
        >
          {{ t('新增一行', 'Add row') }}
        </button>
        <button
          type="button"
          class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="rows.length === 0"
          @click="removeLast"
        >
          {{ t('删除一条', 'Remove one') }}
        </button>
        <button
          type="button"
          class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50"
          @click="resetRows"
        >
          {{ t('重置数据', 'Reset') }}
        </button>
      </template>
      <template #cell-name="{ record }">
        <div class="flex flex-col">
          <span class="font-medium text-gray-900">{{ record.name }}</span>
          <span class="text-xs text-gray-500">{{ record.host }}</span>
        </div>
      </template>
      <template #cell-status="{ record }">
        <span class="rounded-full px-2 py-0.5 text-xs font-medium" :class="statusClass[record.status]">
          {{ statusText(record.status) }}
        </span>
      </template>
      <template #cell-actions="{ record }">
        <button
          type="button"
          class="rounded-md border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-50"
          @click.stop="restart(record)"
        >
          {{ t('重启', 'Restart') }}
        </button>
      </template>
    </GTable>

    <div class="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-500">
      <span>{{ t('已选行数', 'Selected rows') }}：{{ selectedKeys.length }}</span>
      <span>{{ t('最近点击', 'Last click') }}：{{ lastClick || t('无', 'None') }}</span>
      <span>{{ t('最近排序', 'Last sort') }}：{{ lastSortText }}</span>
      <span v-if="lastActionText">{{ lastActionText }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTable, type TableColumn } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface MonitorRow {
  id: string
  name: string
  host: string
  region: string
  latency: number
  status: 'healthy' | 'warning' | 'down'
}

const initialRows: MonitorRow[] = [
  { id: 'svc-01', name: 'api-gateway', host: '10.0.1.12', region: 'cn-east-1', latency: 45, status: 'healthy' },
  { id: 'svc-02', name: 'web-frontend', host: '10.0.1.21', region: 'cn-east-1', latency: 128, status: 'warning' },
  { id: 'svc-03', name: 'auth-service', host: '10.0.2.7', region: 'cn-north-1', latency: 0, status: 'down' },
  { id: 'svc-04', name: 'billing-worker', host: '10.0.3.5', region: 'cn-north-1', latency: 72, status: 'healthy' }
]

const rows = ref<MonitorRow[]>(initialRows.map((row) => ({ ...row })))
const selectedKeys = ref<string[]>([])
const lastClick = ref('')
let nextId = 5

type SortState = { key: string; order: 'asc' | 'desc' | null }
type TableAction = { type: 'add' | 'remove' | 'reset' | 'restart'; name?: string }

const lastSort = ref<SortState | null>(null)
const lastAction = ref<TableAction | null>(null)

const lastSortText = computed(() => {
  const state = lastSort.value
  if (!state) return t('无', 'None')
  if (!state.order) return t('已清除排序', 'Sort cleared')
  const title = columns.value.find((column) => column.key === state.key)?.title ?? state.key
  const direction = state.order === 'asc' ? t('升序', 'ascending') : t('降序', 'descending')
  return `${title} · ${direction}`
})

const lastActionText = computed(() => {
  const action = lastAction.value
  if (!action) return ''
  if (action.type === 'reset') return t('已重置数据', 'Data reset')
  if (action.type === 'add') return t(`新增 ${action.name}`, `Added ${action.name}`)
  if (action.type === 'remove') return t(`删除 ${action.name}`, `Removed ${action.name}`)
  return t(`已重启 ${action.name}`, `Restarted ${action.name}`)
})

const columns = computed<TableColumn[]>(() => [
  { key: 'name', title: t('服务', 'Service'), dataIndex: 'name', width: '200px', sortable: true },
  { key: 'region', title: t('区域', 'Region'), dataIndex: 'region', width: '110px' },
  { key: 'latency', title: t('延迟（ms）', 'Latency (ms)'), dataIndex: 'latency', width: '110px', sortable: true },
  { key: 'status', title: t('状态', 'Status'), dataIndex: 'status', width: '110px' },
  { key: 'actions', title: t('操作', 'Actions'), width: '90px' }
])

const statusClass: Record<MonitorRow['status'], string> = {
  healthy: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  down: 'bg-red-100 text-red-700'
}

function statusText(status: MonitorRow['status']): string {
  const labels: Record<MonitorRow['status'], string> = {
    healthy: t('健康', 'Healthy'),
    warning: t('延迟偏高', 'High latency'),
    down: t('不可用', 'Down')
  }
  return labels[status]
}

function onRowClick(record: MonitorRow): void {
  lastClick.value = `${record.name} (${record.id})`
}

function onSelectionChange(keys: (string | number)[]): void {
  selectedKeys.value = keys.map((key) => String(key))
}

function onSortChange(key: string, order: 'asc' | 'desc' | null): void {
  lastSort.value = { key, order }
}

function addRow(): void {
  const n = nextId++
  rows.value.push({
    id: `svc-${String(n).padStart(2, '0')}`,
    name: `node-${n}`,
    host: `10.0.4.${n}`,
    region: 'cn-east-1',
    latency: 20 + Math.floor(Math.random() * 160),
    status: 'healthy'
  })
  lastAction.value = { type: 'add', name: `node-${n}` }
}

function removeLast(): void {
  const removed = rows.value.pop()
  if (!removed) return
  selectedKeys.value = selectedKeys.value.filter((key) => key !== removed.id)
  lastAction.value = { type: 'remove', name: removed.name }
}

function resetRows(): void {
  rows.value = initialRows.map((row) => ({ ...row }))
  selectedKeys.value = []
  nextId = 5
  lastAction.value = { type: 'reset' }
}

function restart(record: MonitorRow): void {
  record.status = 'healthy'
  record.latency = 20 + Math.floor(Math.random() * 80)
  lastAction.value = { type: 'restart', name: record.name }
}
</script>
