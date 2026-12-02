<template>
  <div class="grid max-w-2xl gap-6">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm text-gray-600">
        {{ t('勾选控制列的显隐，必选列不可取消。', 'Toggle column visibility; required columns cannot be hidden.') }}
      </p>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          @click="showAll"
        >
          {{ t('全部显示', 'Show all') }}
        </button>
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          @click="resetColumns"
        >
          {{ t('重置', 'Reset') }}
        </button>
      </div>
    </div>

    <GColumnConfigEditor
      :columns="columns"
      :visible-columns="visibleColumns"
      :required-columns="requiredColumns"
      @toggle="handleToggle"
    />

    <div>
      <p class="mb-2 text-sm font-semibold text-gray-900">{{ t('表格预览', 'Table preview') }}</p>
      <div class="overflow-x-auto rounded-xl border border-gray-200">
        <table class="w-full text-left text-sm">
          <thead class="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th
                v-for="column in shownColumns"
                :key="column.key"
                class="whitespace-nowrap px-3 py-2 font-medium"
              >
                {{ column.label }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="row in rows" :key="row.name" class="transition-colors hover:bg-gray-50">
              <td
                v-for="column in shownColumns"
                :key="column.key"
                class="whitespace-nowrap px-3 py-2 text-gray-700"
              >
                {{ row[column.key] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="mt-2 text-xs text-gray-500">
        {{ t('当前可见', 'Visible') }}：{{ shownColumns.length }} / {{ columns.length }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumnConfigEditor } from '../../../../src/components/ui/form/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface ColumnDef {
  key: string
  label: string
  description: string
}

const columns = computed<ColumnDef[]>(() => [
  {
    key: 'name',
    label: t('请求名称', 'Request name'),
    description: t('请求路径，必选列。', 'Request path; required column.')
  },
  {
    key: 'method',
    label: t('方法', 'Method'),
    description: t('HTTP 请求方法。', 'HTTP request method.')
  },
  {
    key: 'status',
    label: t('状态码', 'Status'),
    description: t('响应状态码。', 'Response status code.')
  },
  {
    key: 'size',
    label: t('大小', 'Size'),
    description: t('响应体大小。', 'Response body size.')
  },
  {
    key: 'time',
    label: t('耗时', 'Time'),
    description: t('请求总耗时，默认隐藏。', 'Total request time; hidden by default.')
  }
])

const requiredColumns = ['name']

const visibleColumns = reactive<Record<string, boolean>>({
  name: true,
  method: true,
  status: true,
  size: true,
  time: false
})

const rows: Array<Record<string, string>> = [
  { name: '/api/login', method: 'POST', status: '200', size: '1.2 KB', time: '86 ms' },
  { name: '/api/user/profile', method: 'GET', status: '304', size: '—', time: '12 ms' },
  { name: '/api/export', method: 'POST', status: '201', size: '18.6 KB', time: '240 ms' }
]

const shownColumns = computed(() => columns.value.filter((column) => visibleColumns[column.key] !== false))

function handleToggle(key: string, event: Event): void {
  const target = event.target as HTMLInputElement
  visibleColumns[key] = target.checked
}

function showAll(): void {
  for (const key of Object.keys(visibleColumns)) {
    visibleColumns[key] = true
  }
}

function resetColumns(): void {
  Object.assign(visibleColumns, { name: true, method: true, status: true, size: true, time: false })
}
</script>
