<template>
  <div class="space-y-2">
    <div class="flex flex-wrap justify-center gap-8">
      <div v-for="panel in delayPanels" :key="panel.delay">
        <span class="mb-2 block text-sm font-bold">{{ panel.label }}</span>
        <GVirtualScroller
          :items="items"
          :item-size="50"
          :delay="panel.delay"
          scroll-height="200px"
          scroll-width="200px"
          class="rounded border border-gray-200"
        >
          <template #item="{ item, options }">
            <div
              class="flex items-center p-2 text-sm"
              :class="{ 'bg-gray-100': options.odd }"
              style="height: 50px"
            >
              {{ item }}
            </div>
          </template>
        </GVirtualScroller>
      </div>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-2">
      <span class="text-sm font-medium">resizeDelay：</span>
      <button
        v-for="value in resizeOptions"
        :key="value"
        type="button"
        :class="resizeDelay === value ? btnActiveClass : btnClass"
        @click="resizeDelay = value"
      >
        {{ value }}ms
      </button>
      <span class="text-xs text-gray-500">{{ t('当前值', 'Current') }} {{ resizeDelay }}ms</span>
    </div>
    <GVirtualScroller
      :items="wideItems"
      :item-size="120"
      orientation="horizontal"
      :resize-delay="resizeDelay"
      scroll-height="96px"
      scroll-width="100%"
      class="rounded border border-gray-200"
    >
      <template #item="{ item, options }">
        <div
          class="flex h-24 w-[120px] flex-col justify-center border-r border-gray-100 px-3 text-sm"
          :class="{ 'bg-gray-100': options.odd }"
        >
          <span class="text-xs text-gray-500">#{{ options.index + 1 }}</span>
          <span>{{ item }}</span>
        </div>
      </template>
    </GVirtualScroller>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Delay：三列对比 delay=0 / 150 / 500ms 的滚动重算节流；下方横向列表宽度随窗口变化，切换 resizeDelay（0 / 300 / 1000ms）后拖动浏览器窗口宽度，可观察窗口 resize 后重新测量可视范围的延迟。', 'Official Delay: the three columns compare delay=0 / 150 / 500ms scroll throttling; the horizontal list below follows the window width, so pick a resizeDelay (0 / 300 / 1000ms) and drag the browser window to observe the delayed viewport re-measure.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GVirtualScroller } from '../../../../src/components/ui/display/index.ts'
import { btnActiveClass, btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const delayPanels = [
  { label: 'No Delay', delay: 0 },
  { label: '150ms', delay: 150 },
  { label: '500ms', delay: 500 }
]
const resizeOptions = [0, 10, 300, 1000]
const resizeDelay = ref(10)

const items = computed(() =>
  Array.from({ length: 10000 }, (_, i) => `${t('项目', 'Item')} #${i + 1}`)
)
const wideItems = computed(() =>
  Array.from({ length: 300 }, (_, i) => `${t('卡片', 'Card')} ${i + 1}`)
)
</script>
