<template>
  <div class="space-y-2">
    <div class="flex flex-wrap justify-center gap-12">
      <div v-for="mode in modes" :key="mode.align" class="w-80">
        <p class="mb-2 text-sm font-medium text-gray-700">{{ mode.label }}</p>
        <GTimeline :value="events" :align="mode.align" data-key="id">
          <template #content="{ item }">
            <div class="text-sm leading-4">
              <p class="font-medium text-gray-900">{{ item.title }}</p>
              <p class="mt-1 text-xs text-gray-500">{{ item.date }}</p>
            </div>
          </template>
        </GTimeline>
      </div>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Alignment：同一组事件分别以 align="left" / "right" / "alternate" 呈现；top / bottom 仅用于 layout="horizontal"，见「横向时间线」一节。', 'Official Alignment: the same events rendered with align="left" / "right" / "alternate"; top / bottom apply to layout="horizontal" (see the Horizontal section).') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GTimeline } from '../../../../src/components/ui/display/index.ts'
import { createTimelineEvents } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const events = createTimelineEvents()

const modes: Array<{ label: string; align: 'left' | 'right' | 'alternate' }> = [
  { label: 'align="left"', align: 'left' },
  { label: 'align="right"', align: 'right' },
  { label: 'align="alternate"', align: 'alternate' }
]
</script>
