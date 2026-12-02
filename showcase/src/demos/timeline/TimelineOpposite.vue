<template>
  <div class="space-y-2">
    <GTimeline :value="events" data-key="id" class="max-w-2xl">
      <template #opposite="{ item }">
        <div class="text-xs leading-4 text-gray-500">{{ item.date }}</div>
      </template>
      <template #content="{ item }">
        <div class="pb-2">
          <p class="text-sm font-medium leading-4 text-gray-900">{{ item.title }}</p>
          <p class="mt-1 text-sm leading-4 text-gray-500">{{ item.description }}</p>
        </div>
      </template>
    </GTimeline>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Opposite：opposite 插槽在时间轴另一侧渲染日期，content 渲染事件正文，两侧内容共用同一事件对象。', 'Official Opposite: the opposite slot renders the date on the other side of the line while content renders the event body; both slots share the same event object.') }}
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
</script>
