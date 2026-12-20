<template>
  <div class="space-y-2">
    <div class="relative rounded-lg border border-gray-200 bg-gray-50" style="height: 500px">
      <GSpeedDial
        :model="items"
        type="quarter-circle"
        direction="up-left"
        :radius="120"
        :style="{ position: 'absolute', right: '1rem', bottom: '1rem' }"
        :button-props="{ 'aria-label': t('左上四分之一圆', 'Quarter circle up-left') }"
      />
      <GSpeedDial
        :model="items"
        type="quarter-circle"
        direction="up-right"
        :radius="120"
        :style="{ position: 'absolute', left: '1rem', bottom: '1rem' }"
        :button-props="{ 'aria-label': t('右上四分之一圆', 'Quarter circle up-right') }"
      />
      <GSpeedDial
        :model="items"
        type="quarter-circle"
        direction="down-left"
        :radius="120"
        :style="{ position: 'absolute', right: '1rem', top: '1rem' }"
        :button-props="{ 'aria-label': t('左下四分之一圆', 'Quarter circle down-left') }"
      />
      <GSpeedDial
        :model="items"
        type="quarter-circle"
        direction="down-right"
        :radius="120"
        :style="{ position: 'absolute', left: '1rem', top: '1rem' }"
        :button-props="{ 'aria-label': t('右下四分之一圆', 'Quarter circle down-right') }"
      />
      <span class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs text-gray-400">
        {{ t('quarter-circle · 四个角落', 'quarter-circle · four corners') }}
      </span>
    </div>
    <div v-if="logs.length" class="rounded border border-gray-200 bg-white p-3">
      <p class="mb-2 flex items-center gap-1 text-xs font-medium text-gray-500">
        <DdHistory size="14" />
        {{ t('动作日志', 'Action log') }}
      </p>
      <p v-for="(entry, index) in logs" :key="`${entry}-${index}`" class="text-xs text-gray-600">{{ entry }}</p>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('四个主按钮分居容器四角，动作按 up-left / up-right / down-left / down-right 在对应象限以 120 半径扇形展开。', 'Four triggers sit in the container corners and fan their actions into the matching quadrant with radius 120.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Quarter Circle 节：type="quarter-circle" 配合 direction 在按钮的四个角落之一展开动作项。', 'Official Quarter Circle: type="quarter-circle" with direction opens actions into one of the four corners around the trigger.') }}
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
  { zh: '编辑', en: 'Edit', icon: 'fas fa-edit' },
  { zh: '收藏', en: 'Favorite', icon: 'fas fa-star' },
  { zh: '下载', en: 'Download', icon: 'fas fa-download' },
  { zh: '分享', en: 'Share', icon: 'fas fa-share' },
  { zh: '删除', en: 'Delete', icon: 'fas fa-trash' }
]

const items = computed<SpeedDialItem[]>(() =>
  actions.map(action => ({
    label: t(action.zh, action.en),
    icon: action.icon,
    command: () => pushLog(`${t('执行：', 'Ran: ')}${t(action.zh, action.en)}`)
  }))
)
</script>
