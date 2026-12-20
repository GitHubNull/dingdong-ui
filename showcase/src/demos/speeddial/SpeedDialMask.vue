<template>
  <div class="space-y-2">
    <div class="relative h-96 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
      <span class="absolute left-3 top-2 text-xs text-gray-500">mask</span>
      <GSpeedDial
        :model="items"
        direction="up"
        mask
        :style="{ position: 'absolute', right: '1.5rem', bottom: '1.5rem' }"
        :button-props="{ 'aria-label': t('带遮罩菜单', 'Menu with mask') }"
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
      {{ t('展开菜单时显示半透明遮罩，点击遮罩或再次点击主按钮关闭菜单；遮罩为页面级 fixed 覆盖，不只局限在卡片内。', 'Expanding shows a translucent mask; click it or the trigger again to close. The mask is a fixed page-level layer, not limited to the card.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Mask 节：mask 属性在动作菜单后显示模态遮罩，点击遮罩收起；本库遮罩为 fixed inset-0，覆盖整个视口。', 'Official Mask: the mask prop renders a modal layer behind the actions and clicking it closes the menu; here the mask is fixed inset-0 and covers the whole viewport.') }}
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
