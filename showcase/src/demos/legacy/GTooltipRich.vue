<template>
  <div class="flex flex-wrap items-center gap-6">
    <GTooltip
      icon="dd-info"
      :title="t('参数说明', 'Parameter tip')"
      :body="t('正文颜色、背景色、图标/标题前景色与字号均可单独配置。', 'Text, background, accent color and font size are all customizable.')"
      background-color="rgb(15, 23, 42)"
      text-color="rgb(226, 232, 240)"
      foreground-color="rgb(251, 191, 36)"
      :font-size="13"
      placement="top"
      :width="280"
    >
      <span :class="triggerClass">{{ t('富内容 + 配色字号', 'Rich content & theme') }}</span>
    </GTooltip>

    <GTooltip
      icon="dd-timer"
      :title="t('限时提示（3 秒自动消失）', 'Auto dismiss (3s)')"
      :body="t('duration 设为 3000，持续显示设为 persistent 则一直显示。', 'duration=3000 closes automatically; persistent stays open.')"
      :duration="3000"
      :delay="200"
      :hide-delay="600"
      :transition-duration="150"
      placement="bottom"
      :width="260"
    >
      <span :class="triggerClass">{{ t('显示 3 秒后消失', 'Auto hide after 3s') }}</span>
    </GTooltip>

    <GTooltip
      trigger="click"
      icon="dd-pin"
      :title="t('点击触发 · 常驻', 'Click trigger · persistent')"
      body="duration='persistent' 时不自动关闭，再次点击或点击外部关闭。"
      duration="persistent"
      placement="right"
      background-color="rgb(17, 24, 39)"
      text-color="rgb(249, 250, 251)"
      foreground-color="rgb(96, 165, 250)"
      :font-size="13"
    >
      <span :class="triggerClass">{{ t('点击常驻提示', 'Click persistent tip') }}</span>
    </GTooltip>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTooltip } from '../../../../src/components/ui/feedback/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const triggerClass = 'cursor-pointer rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 shadow-sm hover:border-amber-400'
</script>
