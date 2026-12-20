<template>
  <div class="space-y-2">
    <GTimeline :value="rows" align="alternate" data-key="id" class="mx-auto max-w-2xl">
      <template #opposite="{ item, index }">
        <div :class="index % 2 === 0 ? 'text-right' : 'text-left'">
          <p class="text-xs font-medium text-gray-700">{{ item.dateLabel }}</p>
          <p class="text-xs text-gray-500">{{ item.timeLabel }}</p>
        </div>
      </template>
      <template #marker="{ item }">
        <span
          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-lg"
          :class="item.color"
        >
          <component :is="item.icon" size="18" />
        </span>
      </template>
      <template #content="{ item }">
        <div class="mb-4 rounded-xl border border-gray-200 bg-white p-5 text-left shadow-sm">
          <div class="mb-3 flex items-center gap-3">
            <span
              class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-600"
            >
              {{ item.initials }}
            </span>
            <span class="font-bold text-gray-900">{{ item.title }}</span>
          </div>
          <p class="text-sm leading-relaxed text-gray-600">{{ item.description }}</p>
          <ul v-if="item.details" class="mt-3 space-y-1">
            <li
              v-for="detail in item.details"
              :key="detail"
              class="flex items-center gap-2 text-sm text-gray-500"
            >
              <RiCheckboxBlankCircleLine size="12" class="shrink-0 text-gray-400" />
              {{ detail }}
            </li>
          </ul>
          <div
            v-if="item.tracking"
            class="mt-4 flex items-center rounded-lg bg-gray-100 p-3 text-sm text-gray-600"
          >
            <RiMapPin2Line size="16" class="mr-2 shrink-0" />
            {{ t('运单号', 'Tracking') }}：{{ item.tracking }}
          </div>
        </div>
      </template>
    </GTimeline>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Custom：marker 渲染彩色图标圆点，opposite 显示日期与时间，content 渲染订单事件卡片（标题、描述、明细与运单号）。', 'Official Custom: marker renders a colored icon dot, opposite shows date and time, and content renders order event cards with title, description, details and tracking number.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import { DdUndo, DdUser } from '../../../../src/components/ui/icon/ddCompatIcons'
import { RiBankCardLine, RiCheckboxBlankCircleLine, RiMapPin2Line, RiShoppingCart2Line, RiTruckLine } from '@remixicon/vue'
import { i18n } from '../../../../src/i18n'
import { GTimeline } from '../../../../src/components/ui/display/index.ts'
import { createTimelineEvents } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const decorations: Array<{ icon: Component; color: string; initials: string }> = [
  { icon: RiShoppingCart2Line, color: 'bg-blue-500', initials: 'JD' },
  { icon: RiBankCardLine, color: 'bg-green-500', initials: 'SY' },
  { icon: RiTruckLine, color: 'bg-orange-500', initials: 'MK' },
  { icon: DdUser, color: 'bg-violet-500', initials: 'LT' },
  { icon: DdUndo, color: 'bg-rose-500', initials: 'KF' }
]

const localizedDetails = computed<Record<string, string[]>>(() => ({
  e1: [
    t('2x 无线耳机', '2x Wireless Headphones'),
    t('1x 手机壳', '1x Phone Case'),
    t('1x USB-C 线缆', '1x USB-C Cable')
  ]
}))

const localizedTracking = computed<Record<string, string>>(() => ({
  e3: 'TRK-892374651'
}))

const rows = computed(() =>
  createTimelineEvents().map((event, index) => {
    const [datePart, timePart] = event.date.split(' ')
    return {
      ...event,
      ...decorations[index % decorations.length],
      dateLabel: datePart,
      timeLabel: timePart,
      details: localizedDetails.value[event.id],
      tracking: localizedTracking.value[event.id]
    }
  })
)
</script>
