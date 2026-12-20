<template>
  <div class="space-y-2">
    <div class="relative h-96 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
      <span class="absolute left-3 top-2 text-xs text-gray-500">
        {{ t('右下角悬浮动作按钮 · direction="up"', 'Floating action button at bottom-right · direction="up"') }}
      </span>
      <GSpeedDial
        :model="items"
        direction="up"
        :style="{ position: 'absolute', right: '1.25rem', bottom: '1.25rem' }"
        :button-props="{ 'aria-label': t('常用操作', 'Common actions') }"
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
      {{ t('点击主按钮展开编辑 / 收藏 / 下载 / 分享 / 删除，点击动作执行命令并收起菜单。', 'Click the trigger to reveal edit / favorite / download / share / delete; choosing an action runs its command and closes the menu.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Basic 节：悬浮主按钮展开相关动作；动作数据取自 createSpeedDialActions（fas 类名经 resolveFasIcon 映射为 Remix 图标）。', 'Official Basic: a floating trigger reveals related actions; action data comes from createSpeedDialActions (fas names map to Remix icons via resolveFasIcon).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DdHistory } from '../../../../src/components/ui/icon/ddCompatIcons'
import { i18n } from '../../../../src/i18n'
import { GSpeedDial } from '../../../../src/components/ui/feedback/index.ts'
import type { SpeedDialItem } from '../../../../src/components/ui/types/index.ts'
import { createSpeedDialActions } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const labelsEn: Record<string, string> = {
  编辑: 'Edit',
  收藏: 'Favorite',
  下载: 'Download',
  分享: 'Share',
  删除: 'Delete'
}

const logs = ref<string[]>([])

function pushLog(text: string): void {
  logs.value = [text, ...logs.value].slice(0, 5)
}

const items = computed<SpeedDialItem[]>(() =>
  createSpeedDialActions().map(action => {
    const label = t(action.label, labelsEn[action.label] ?? action.label)
    return {
      ...action,
      label,
      // createSpeedDialActions 中的 fas fa-pen 未在 fasIconMap 注册，换成已映射的 fas fa-edit
      icon: action.icon === 'fas fa-pen' ? 'fas fa-edit' : action.icon,
      command: () => pushLog(`${t('执行：', 'Ran: ')}${label}`)
    }
  })
)
</script>
