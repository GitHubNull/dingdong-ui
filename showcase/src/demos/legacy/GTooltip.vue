<template>
  <div class="space-y-6">
    <label class="flex w-fit items-center gap-2 text-sm text-gray-700">
      <input v-model="tooltipsDisabled" type="checkbox" class="h-4 w-4" />
      {{ t('禁用下方四个方向提示（disabled）', 'Disable the four placement tooltips (disabled)') }}
    </label>

    <div class="flex flex-wrap items-center gap-6">
      <GTooltip :content="t('上方提示', 'Tooltip on top')" placement="top" :disabled="tooltipsDisabled">
        <span :class="triggerClass">{{ t('上', 'Top') }}</span>
      </GTooltip>
      <GTooltip :content="t('下方提示', 'Tooltip on bottom')" placement="bottom" :disabled="tooltipsDisabled">
        <span :class="triggerClass">{{ t('下', 'Bottom') }}</span>
      </GTooltip>
      <GTooltip :content="t('左侧提示', 'Tooltip on left')" placement="left" :disabled="tooltipsDisabled">
        <span :class="triggerClass">{{ t('左', 'Left') }}</span>
      </GTooltip>
      <GTooltip :content="t('右侧提示', 'Tooltip on right')" placement="right" :disabled="tooltipsDisabled">
        <span :class="triggerClass">{{ t('右', 'Right') }}</span>
      </GTooltip>
    </div>

    <div class="flex flex-wrap items-center gap-6">
      <GTooltip placement="bottom" :width="260" :delay="300">
        <template #content>
          {{ t('内容来自 content 插槽：width 设为 260 像素，delay 为 300 毫秒。', 'Content comes from the content slot: width is 260px and delay is 300ms.') }}
        </template>
        <span :class="triggerClass">{{ t('自定义内容与宽度', 'Custom content and width') }}</span>
      </GTooltip>
      <GTooltip :content="t('没有箭头', 'No arrow')" placement="right" :arrow="false">
        <span :class="triggerClass">{{ t('隐藏箭头', 'Hide arrow') }}</span>
      </GTooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTooltip } from '../../../../src/components/ui/feedback/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const tooltipsDisabled = ref(false)
const triggerClass = 'cursor-help rounded border border-dashed border-gray-400 px-3 py-1 text-sm text-gray-700'
</script>
