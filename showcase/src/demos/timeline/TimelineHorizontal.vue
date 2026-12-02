<template>
  <div class="space-y-2">
    <div class="flex flex-col gap-6 overflow-x-auto">
      <GTimeline :value="milestones" layout="horizontal" align="top" data-key="year" class="min-w-[560px]">
        <template #content="{ item }">
          <p class="text-sm">
            <span class="font-semibold text-gray-900">{{ item.year }}</span>
            <span class="ml-1 text-xs text-gray-500">{{ item.label }}</span>
          </p>
        </template>
      </GTimeline>
      <GTimeline :value="milestones" layout="horizontal" align="bottom" data-key="year" class="min-w-[560px]">
        <template #content="{ item }">
          <p class="text-sm">
            <span class="font-semibold text-gray-900">{{ item.year }}</span>
            <span class="ml-1 text-xs text-gray-500">{{ item.label }}</span>
          </p>
        </template>
      </GTimeline>
      <GTimeline :value="milestones" layout="horizontal" align="alternate" data-key="year" class="min-w-[560px]">
        <template #opposite>&nbsp;</template>
        <template #content="{ item }">
          <p class="text-sm">
            <span class="font-semibold text-gray-900">{{ item.year }}</span>
            <span class="ml-1 text-xs text-gray-500">{{ item.label }}</span>
          </p>
        </template>
      </GTimeline>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Horizontal：layout="horizontal" 时 align 取 top / bottom / alternate，内容在线条上下交替；窄视口下保持最小宽度并横向滚动。', 'Official Horizontal: with layout="horizontal", align accepts top / bottom / alternate so content alternates above and below the line; a minimum width keeps it scrollable on narrow viewports.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTimeline } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const milestones = computed(() => [
  { year: '2026', label: t('立项', 'Kickoff') },
  { year: '2027', label: t('内测', 'Beta') },
  { year: '2028', label: t('公测', 'Public Beta') },
  { year: '2029', label: t('正式发布', 'Release') }
])
</script>
