<template>
  <div class="space-y-2">
    <div class="relative rounded-lg border border-gray-200 bg-gray-50" style="height: 500px">
      <GSpeedDial
        :model="items"
        type="semi-circle"
        direction="up"
        :radius="80"
        button-class="!bg-emerald-600 hover:!bg-emerald-700 focus:!ring-emerald-400"
        :style="{ position: 'absolute', left: 'calc(50% - 1.5rem)', bottom: '1rem' }"
        :button-props="{ 'aria-label': t('向上半圆展开', 'Semi circle upward') }"
      />
      <GSpeedDial
        :model="items"
        type="semi-circle"
        direction="down"
        :radius="80"
        button-class="!bg-emerald-600 hover:!bg-emerald-700 focus:!ring-emerald-400"
        :style="{ position: 'absolute', left: 'calc(50% - 1.5rem)', top: '1rem' }"
        :button-props="{ 'aria-label': t('向下半圆展开', 'Semi circle downward') }"
      />
      <GSpeedDial
        :model="items"
        type="semi-circle"
        direction="left"
        :radius="80"
        button-class="!bg-emerald-600 hover:!bg-emerald-700 focus:!ring-emerald-400"
        :style="{ position: 'absolute', top: 'calc(50% - 1.5rem)', right: '1rem' }"
        :button-props="{ 'aria-label': t('向左半圆展开', 'Semi circle to the left') }"
      />
      <GSpeedDial
        :model="items"
        type="semi-circle"
        direction="right"
        :radius="80"
        button-class="!bg-emerald-600 hover:!bg-emerald-700 focus:!ring-emerald-400"
        :style="{ position: 'absolute', top: 'calc(50% - 1.5rem)', left: '1rem' }"
        :button-props="{ 'aria-label': t('向右半圆展开', 'Semi circle to the right') }"
      />
      <span class="pointer-events-none absolute left-3 top-2 text-xs text-gray-400">
        {{ t('semi-circle · 四个方向', 'semi-circle · four directions') }}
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
      {{ t('同一组 5 个动作分别在上下左右四侧以半圆展开，半径 80，主按钮统一为绿色。', 'The same five actions fan out as half-circles on all four sides with radius 80; triggers are green.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Semi Circle 节：type="semi-circle" 配合 direction 在按钮一侧形成半圆；官方 success severity 以 buttonClass 静态类替代。', 'Official Semi Circle: type="semi-circle" with direction forms a half-circle on one side; the official success severity is replaced by static buttonClass utilities.') }}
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
