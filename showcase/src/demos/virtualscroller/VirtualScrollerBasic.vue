<template>
  <div class="space-y-2">
    <div class="flex justify-center">
      <GVirtualScroller
        :items="items"
        :item-size="50"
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
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Basic：items、itemSize 与 item 插槽是必需项，十万项只渲染可视窗口；options.odd 控制斑马纹，视口尺寸由 scroll-width / scroll-height 指定。', 'Official Basic: items, itemSize and the item slot are required; 100,000 rows render only the visible window, options.odd drives striping, and scroll-width / scroll-height size the viewport.') }}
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
