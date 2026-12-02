<template>
  <div class="space-y-2">
    <GTimeline :value="events" data-key="id" class="max-w-2xl">
      <template #content="{ item }">
        <div class="pb-2">
          <p class="text-sm font-medium leading-4 text-gray-900">{{ item.title }}</p>
          <p class="mt-1 text-sm leading-4 text-gray-500">{{ item.description }}</p>
          <p class="mt-1 text-xs text-gray-400">{{ item.date }}</p>
        </div>
      </template>
    </GTimeline>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic：value 传入事件集合，content 插槽渲染每个事件；示例数据含状态标题、时间与描述。', 'Official Basic: pass the event collection to value and render each event through the content slot; the sample data carries a status title, timestamp and description.') }}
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
