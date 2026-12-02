<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
      <label class="flex items-center gap-2">
        <span class="text-gray-500">variant</span>
        <select
          v-model="variant"
          class="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option v-for="option in variantOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-gray-500">background</span>
        <button
          v-for="option in backgroundOptions"
          :key="option.value"
          type="button"
          class="rounded-md border px-2.5 py-1 transition-colors"
          :class="
            background === option.value
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
          "
          @click="background = option.value"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <GStatusBar :variant="variant" :background="background" :gap="12">
      <template #left>
        <span class="status-indicator">
          <span class="indicator-dot" :class="online ? 'active' : 'inactive'"></span>
          <span class="font-medium">{{ online ? t('已连接', 'Connected') : t('已断开', 'Disconnected') }}</span>
        </span>
        <span class="status-separator" aria-hidden="true"></span>
        <span>{{ t('工作区', 'Workspace') }}：dingdong</span>
      </template>
      <template #center>
        <span>{{ t('最近同步', 'Last sync') }}：{{ lastSync || t('尚未同步', 'Not synced yet') }}</span>
      </template>
      <template #right>
        <span>{{ t('已同步', 'Synced') }} {{ syncCount }} {{ t('次', 'times') }}</span>
        <span class="status-separator" aria-hidden="true"></span>
        <span>v0.4.0</span>
      </template>
    </GStatusBar>

    <div class="flex flex-wrap items-center gap-3">
      <GButton size="sm" :variant="online ? 'danger' : 'success'" @click="toggleOnline">
        {{ online ? t('断开连接', 'Disconnect') : t('重新连接', 'Reconnect') }}
      </GButton>
      <GButton size="sm" variant="secondary" :disabled="!online" @click="syncNow">
        {{ t('立即同步', 'Sync now') }}
      </GButton>
      <span class="text-sm text-gray-500">
        {{
          online
            ? t('左侧状态指示点为绿色，同步按钮可用。', 'The left indicator dot is green and Sync is enabled.')
            : t('断开后指示点变红，同步按钮不可用。', 'After disconnecting the dot turns red and Sync is disabled.')
        }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GButton } from '../../../../src/components/ui/basic/index.ts'
import { GStatusBar } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

type StatusVariant = 'default' | 'compact' | 'minimal'
type StatusBackground = 'light' | 'dark' | 'primary' | 'success' | 'warning' | 'danger'

const variant = ref<StatusVariant>('default')
const background = ref<StatusBackground>('light')
const online = ref(true)
const syncCount = ref(0)
const lastSync = ref('')

const variantOptions = computed<Array<{ value: StatusVariant; label: string }>>(() => [
  { value: 'default', label: t('默认', 'Default') },
  { value: 'compact', label: t('紧凑', 'Compact') },
  { value: 'minimal', label: t('极简', 'Minimal') }
])

const backgroundOptions = computed<Array<{ value: StatusBackground; label: string }>>(() => [
  { value: 'light', label: t('浅色', 'Light') },
  { value: 'dark', label: t('深色', 'Dark') },
  { value: 'primary', label: t('主色', 'Primary') },
  { value: 'success', label: t('成功', 'Success') },
  { value: 'warning', label: t('警告', 'Warning') },
  { value: 'danger', label: t('危险', 'Danger') }
])

function toggleOnline(): void {
  online.value = !online.value
}

function syncNow(): void {
  if (!online.value) return
  syncCount.value += 1
  lastSync.value = new Date().toLocaleTimeString()
}
</script>
