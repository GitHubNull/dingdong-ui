<template>
  <div class="space-y-2">
    <div class="flex justify-center">
      <GVirtualScroller
        :items="items"
        :item-size="50"
        orientation="horizontal"
        scroll-height="200px"
        scroll-width="200px"
        class="rounded border border-gray-200"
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
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Horizontal：orientation="horizontal" 时 itemSize 指项宽，内容以 writing-mode: vertical-lr 竖排，滚动方向为水平。', 'Official Horizontal: with orientation="horizontal", itemSize is the item width, content is set in vertical-lr writing mode, and scrolling happens horizontally.') }}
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
