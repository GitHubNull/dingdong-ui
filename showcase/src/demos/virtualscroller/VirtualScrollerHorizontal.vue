<template>
  <div class="space-y-2">
    <GVirtualScroller
      :items="items"
      :item-size="50"
      orientation="horizontal"
      scroll-height="200px"
      class="rounded border border-gray-200"
      :style="{ overflowY: 'hidden' }"
    >
      <template #item="{ item, options }">
        <div
          class="flex items-center p-2 text-sm"
          :class="{ 'bg-gray-100': options.odd }"
          style="width: 50px; height: 200px; writing-mode: vertical-lr"
        >
          {{ item }}
        </div>
      </template>
    </GVirtualScroller>
    <p class="text-xs text-gray-500">
      {{ t('横向滚动：orientation="horizontal" 时 itemSize 指项宽，内容以 writing-mode: vertical-lr 竖排；组件默认充满父容器宽度并横向滚动。', 'Horizontal: with orientation="horizontal", itemSize is the item width, content is set in vertical-lr writing mode, and the scroller fills the available width with horizontal scrolling.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GVirtualScroller } from '../../../../src/components/ui/display/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const items = computed(() =>
  Array.from({ length: 100000 }, (_, i) => `${t('项目', 'Item')} #${i + 1}`)
)
</script>
