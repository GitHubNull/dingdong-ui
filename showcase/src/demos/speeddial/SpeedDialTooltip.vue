<template>
  <div class="space-y-2">
    <div class="relative h-96 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
      <span class="absolute left-3 top-2 text-xs text-gray-500">tooltipOptions · {{ t('原生 title 提示', 'native title hints') }}</span>
      <GSpeedDial
        :model="items"
        direction="up"
        :style="{ position: 'absolute', left: '1.5rem', bottom: '1.5rem' }"
        button-class="!bg-rose-600 hover:!bg-rose-700 focus:!ring-rose-400"
        :tooltip-options="{ position: 'right' }"
        :button-props="{ 'aria-label': t('左侧菜单', 'Left menu') }"
      />
      <GSpeedDial
        :model="items"
        direction="up"
        :style="{ position: 'absolute', right: '1.5rem', bottom: '1.5rem' }"
        button-class="!bg-sky-600 hover:!bg-sky-700 focus:!ring-sky-400"
        :tooltip-options="{ position: 'left' }"
        :button-props="{ 'aria-label': t('右侧菜单', 'Right menu') }"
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
      {{ t('悬停任一动作按钮，浏览器原生提示会显示其 label；点击动作执行并写入日志。', 'Hover any action to see its label in the native browser tooltip; clicking runs the command and logs it.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('官方 Tooltip 的等价适配：本库 GSpeedDial 提供 tooltipOptions 时给动作项附加原生 title（未集成 GTooltip），悬停可见 label；官方 position 等选项不生效。', 'Official Tooltip equivalent: when tooltipOptions is provided, GSpeedDial attaches a native title to each action (no GTooltip integration), so hovering shows the label; the official position options are not applied.') }}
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
  { zh: '添加', en: 'Add', icon: 'fas fa-edit' },
  { zh: '更新', en: 'Update', icon: 'fas fa-sync-alt' },
  { zh: '删除', en: 'Delete', icon: 'fas fa-trash' },
  { zh: '上传', en: 'Upload', icon: 'fas fa-upload' },
  { zh: '分享', en: 'Share', icon: 'fas fa-share' }
]

const items = computed<SpeedDialItem[]>(() =>
  actions.map(action => ({
    label: t(action.zh, action.en),
    icon: action.icon,
    command: () => pushLog(`${t('执行：', 'Ran: ')}${t(action.zh, action.en)}`)
  }))
)
</script>
