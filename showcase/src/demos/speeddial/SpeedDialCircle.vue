<template>
  <div class="space-y-2">
    <div class="relative flex h-96 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
      <span class="absolute left-3 top-2 text-xs text-gray-500">circle · radius=80</span>
      <GSpeedDial
        :model="items"
        type="circle"
        :radius="80"
        button-class="!bg-amber-500 hover:!bg-amber-600 focus:!ring-amber-400"
        :button-props="{ 'aria-label': t('圆形菜单', 'Circle menu') }"
      />
    </div>
    <div v-if="logs.length" class="rounded border border-gray-200 bg-white p-3">
      <p class="mb-2 flex items-center gap-1 text-xs font-medium text-gray-500">
        <DdHistory size="14" />
        {{ t('动作日志', 'Action log') }}
      </p>
      <p v-for="(entry, index) in logs" :key="`${entry}-${index}`" class="text-xs text-gray-600">{{ entry }}</p>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('8 个动作绕主按钮整圆均布，radius 控制展开半径；主按钮用按钮类覆盖为琥珀色。', 'Eight actions are distributed around the trigger; radius controls the ring. The trigger is re-coloured amber via button classes.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Circle 节：type="circle" 让动作项围绕主按钮一圈排布，radius=80；官方 buttonProps 的 severity 在本库以 buttonClass 静态类替代。', 'Official Circle: type="circle" distributes actions in a full ring around the trigger with radius=80; the official severity button prop maps to static buttonClass utilities here.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdHistory } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GSpeedDial } from '../../../../src/components/ui/feedback/index.ts'
import type { SpeedDialItem } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const logs = ref<string[]>([])

function pushLog(text: string): void {
  logs.value = [text, ...logs.value].slice(0, 5)
}

const actions = [
  { zh: '用户', en: 'User', icon: 'fas fa-user' },
  { zh: '设置', en: 'Settings', icon: 'fas fa-cog' },
  { zh: '收藏', en: 'Favorite', icon: 'fas fa-heart' },
  { zh: '编辑', en: 'Edit', icon: 'fas fa-edit' },
  { zh: '刷新', en: 'Refresh', icon: 'fas fa-sync-alt' },
  { zh: '复制', en: 'Copy', icon: 'fas fa-copy' },
  { zh: '下载', en: 'Download', icon: 'fas fa-download' },
  { zh: '文件夹', en: 'Folder', icon: 'fas fa-folder' }
]

const items = computed<SpeedDialItem[]>(() =>
  actions.map(action => ({
    label: t(action.zh, action.en),
    icon: action.icon,
    command: () => pushLog(`${t('执行：', 'Ran: ')}${t(action.zh, action.en)}`)
  }))
)
</script>
