<template>
  <div class="space-y-4">
    <div class="h-72 overflow-hidden rounded-lg border border-gray-200 bg-white">
      <GTabs v-model="activeTab" :tabs="tabs" :compact="compact" @tab-change="handleTabChange">
        <template #actions>
          <button type="button" :class="compact ? compactOnClass : compactOffClass" @click="compact = !compact">
            {{ compact ? t('标准', 'Standard') : t('紧凑', 'Compact') }}
          </button>
        </template>

        <GTabPanel name="overview" :active-tab="activeTab">
          <div class="space-y-3 p-4">
            <h4 class="text-sm font-semibold text-gray-900">{{ t('工作区概览', 'Workspace overview') }}</h4>
            <p class="text-sm leading-6 text-gray-600">
              {{
                t(
                  '点击上方标签切换内容区域。GTabs 是受控组件，激活项由 v-model 决定；导航条右侧的 actions 插槽可放置操作按钮。',
                  'Click a tab to switch panes. GTabs is controlled by v-model; the actions slot on the right holds extra buttons.'
                )
              }}
            </p>
            <div class="grid grid-cols-3 gap-2">
              <div v-for="stat in stats" :key="stat.label" class="rounded-md bg-gray-50 p-2 text-center">
                <p class="text-lg font-semibold text-gray-900">{{ stat.value }}</p>
                <p class="text-xs text-gray-500">{{ stat.label }}</p>
              </div>
            </div>
          </div>
        </GTabPanel>

        <GTabPanel name="traffic" :active-tab="activeTab">
          <div class="space-y-2 p-4">
            <h4 class="text-sm font-semibold text-gray-900">{{ t('请求列表', 'Requests') }}</h4>
            <ul class="divide-y divide-gray-100 rounded border border-gray-200">
              <li v-for="row in requests" :key="row.path" class="flex items-center gap-3 px-3 py-1.5 text-xs">
                <span class="w-14 rounded bg-gray-100 px-1 py-0.5 text-center font-mono text-gray-600">{{ row.method }}</span>
                <span class="min-w-0 flex-1 truncate font-mono text-gray-700">{{ row.path }}</span>
                <span :class="row.tone">{{ row.status }}</span>
              </li>
            </ul>
          </div>
        </GTabPanel>

        <GTabPanel name="settings" :active-tab="activeTab">
          <div class="space-y-2 p-4">
            <h4 class="text-sm font-semibold text-gray-900">{{ t('面板设置', 'Panel settings') }}</h4>
            <label class="flex items-center justify-between gap-3 rounded border border-gray-200 px-3 py-2 text-sm text-gray-700">
              <span>{{ t('自动刷新', 'Auto refresh') }}</span>
              <input v-model="autoRefresh" type="checkbox" class="h-4 w-4" />
            </label>
            <label class="flex items-center justify-between gap-3 rounded border border-gray-200 px-3 py-2 text-sm text-gray-700">
              <span>{{ t('声音提醒', 'Sound alerts') }}</span>
              <input v-model="soundAlerts" type="checkbox" class="h-4 w-4" />
            </label>
            <p class="text-xs text-gray-500">
              {{ t('面板切换由 GTabs 控制，面板显隐由 GTabPanel 的 active-tab 决定。', 'GTabs controls switching, while GTabPanel shows or hides panes via active-tab.') }}
            </p>
          </div>
        </GTabPanel>
      </GTabs>
    </div>

    <p class="text-xs text-gray-500">
      {{ t('最近切换', 'Last change') }}：{{ lastTabLabel || '—' }} · {{ t('标签模式', 'Tab mode') }}：{{ compact ? t('紧凑', 'compact') : t('标准', 'standard') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Component } from 'vue'
import { DdDashboard, DdGlobe, DdSettings } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GTabs, GTabPanel } from '../../../../src/components/ui/navigation/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

interface DemoTab {
  name: string
  label: string
  icon?: Component
}

const tabs = computed<DemoTab[]>(() => [
  { name: 'overview', label: t('概览', 'Overview'), icon: DdDashboard },
  { name: 'traffic', label: t('流量', 'Traffic'), icon: DdGlobe },
  { name: 'settings', label: t('设置', 'Settings'), icon: DdSettings }
])

const activeTab = ref('overview')
const compact = ref(false)
const autoRefresh = ref(true)
const soundAlerts = ref(false)
const lastTabName = ref('')
const lastTabLabel = computed(() => tabs.value.find((tab) => tab.name === lastTabName.value)?.label ?? '')

const stats = computed(() => [
  { value: '12', label: t('活动任务', 'Active jobs') },
  { value: '3', label: t('告警', 'Warnings') },
  { value: '98%', label: t('成功率', 'Success rate') }
])

const requests = [
  { method: 'GET', path: '/api/users', status: 200, tone: 'text-green-600' },
  { method: 'POST', path: '/api/login', status: 201, tone: 'text-green-600' },
  { method: 'PUT', path: '/api/profile', status: 204, tone: 'text-green-600' },
  { method: 'DELETE', path: '/api/session', status: 401, tone: 'text-red-600' }
]

const compactOnClass =
  'rounded border border-blue-600 bg-blue-600 px-2 py-0.5 text-xs font-medium text-white hover:bg-blue-700'
const compactOffClass =
  'rounded border border-gray-300 bg-white px-2 py-0.5 text-xs font-medium text-gray-600 hover:bg-gray-100'

function handleTabChange(name: string): void {
  lastTabName.value = name
}
</script>
