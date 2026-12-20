<template>
  <div class="space-y-2">
    <div class="relative rounded-lg border border-gray-200 bg-gray-50" style="height: 500px">
      <GSpeedDial
        :model="items"
        direction="up"
        :style="{ position: 'absolute', left: 'calc(50% - 1.5rem)', bottom: '1rem' }"
        :button-props="{ 'aria-label': t('向上线性展开', 'Linear upward') }"
      />
      <GSpeedDial
        :model="items"
        direction="down"
        :style="{ position: 'absolute', left: 'calc(50% - 1.5rem)', top: '1rem' }"
        :button-props="{ 'aria-label': t('向下线性展开', 'Linear downward') }"
      />
      <GSpeedDial
        :model="items"
        direction="left"
        :style="{ position: 'absolute', top: 'calc(50% - 1.5rem)', right: '1rem' }"
        :button-props="{ 'aria-label': t('向左线性展开', 'Linear to the left') }"
      />
      <GSpeedDial
        :model="items"
        direction="right"
        :style="{ position: 'absolute', top: 'calc(50% - 1.5rem)', left: '1rem' }"
        :button-props="{ 'aria-label': t('向右线性展开', 'Linear to the right') }"
      />
      <span class="pointer-events-none absolute left-3 top-2 text-xs text-gray-400">
        {{ t('linear · 四个方向', 'linear · four directions') }}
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
      {{ t('主按钮分别位于上下左右四侧，动作沿 direction 指定的方向线性排开；点击动作写入日志并收起。', 'Triggers sit on each side and fan their actions out along the configured direction; choosing an action logs it and closes the menu.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Linear 节：type="linear"（默认）按 direction 向上 / 向下 / 向左 / 向右展开，四向同屏对照。', 'Official Linear: type="linear" (default) opens up / down / left / right according to direction, shown side by side here.') }}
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
