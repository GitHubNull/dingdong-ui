<template>
  <div class="space-y-2">
    <div class="flex justify-center">
      <GVirtualScroller
        :items="rows"
        :item-size="[50, 100]"
        orientation="both"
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
            <div class="truncate" style="width: 100px">{{ item }}</div>
          </div>
        </template>
      </GVirtualScroller>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Grid：orientation="both" 时 itemSize=[行高, 列宽]、items 为二维数组；行虚拟化 + 横向原生滚动，500 行 × 40 列仅渲染可视行。', 'Official Grid: orientation="both" takes itemSize=[rowHeight, columnWidth] and a two-dimensional items array; rows are virtualized while horizontal native scrolling covers 500 rows x 40 columns.') }}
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

const rows = computed(() =>
  Array.from({ length: 500 }, (_, i) =>
    Array.from({ length: 40 }, (_, j) => `${t('项目', 'Item')} #${i + 1}_${j + 1}`)
  )
)
</script>
