<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
      <label for="sd-delay" class="text-sm text-gray-700">transitionDelay</label>
      <input
        id="sd-delay"
        v-model.number="delay"
        type="range"
        min="0"
        max="300"
        step="10"
        class="w-48 accent-blue-600"
      />
      <span class="font-mono text-sm text-gray-700">{{ delay }} ms</span>
      <span class="flex flex-wrap gap-1">
        <button
          v-for="preset in presets"
          :key="preset"
          type="button"
          class="rounded-md border px-2 py-0.5 text-xs transition-colors"
          :class="delay === preset
            ? 'border-blue-500 bg-blue-50 text-blue-700'
            : 'border-gray-300 text-gray-600 hover:bg-gray-50'"
          @click="delay = preset"
        >
          {{ preset }} ms
        </button>
      </span>
    </div>
    <div class="relative h-96 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
      <span class="absolute left-3 top-2 text-xs text-gray-500">
        {{ t('第 n 项延迟 = n ×', 'Item n delay = n ×') }} {{ delay }} ms
      </span>
      <GSpeedDial
        :model="items"
        direction="up"
        :transition-delay="delay"
        :style="{ position: 'absolute', left: 'calc(50% - 1.5rem)', bottom: '1.25rem' }"
        :button-props="{ 'aria-label': t('过渡延迟示例', 'Transition delay demo') }"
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
      {{ t('拖动滑块或点选预设值即时修改 transitionDelay，展开观察动作项依次出现的节奏；收起时按逆序延迟。', 'Drag the slider or pick a preset to update transitionDelay live; expand to watch actions appear in sequence, and collapse runs the delays in reverse.') }}
    </p>
    <p class="text-xs text-gray-400">
      {{ t('对齐官方 Transition Delay 节：transitionDelay 指定每个动作项之间的出现延迟毫秒数（官方示例为 0 / 80 / 150），本示例以滑块交互调节。', 'Official Transition Delay: transitionDelay sets the millisecond step between action appearances (0 / 80 / 150 in the official demo); this demo exposes it through an interactive slider.') }}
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

const presets = [0, 30, 80, 150]
const delay = ref(30)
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
