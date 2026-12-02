<template>
  <div class="space-y-2">
    <p class="text-sm text-gray-600">{{ t('已加载', 'Loaded') }} {{ loaded }} / {{ total }}</p>
    <div class="flex justify-center">
      <GVirtualScroller
        :items="items"
        :item-size="50"
        show-loader
        :delay="250"
        :loading="loading"
        lazy
        scroll-height="200px"
        scroll-width="200px"
        class="rounded border border-gray-200"
        @lazy-load="onLazyLoad"
      >
        <template #item="{ item, options }">
          <div
            class="flex items-center p-2 text-sm"
            :class="{ 'bg-gray-100': options.odd, 'text-gray-400': item === null }"
            style="height: 50px"
          >
            {{ item ?? t('加载中…', 'Loading…') }}
          </div>
        </template>
      </GVirtualScroller>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Lazy：开启 lazy 后滚动触发 lazy-load（携带 first / last），示例以固定 400ms 模拟后端返回并回填区间数据，加载期间 show-loader 显示遮罩。', 'Official Lazy: with lazy enabled, scrolling emits lazy-load (first / last); the sample imitates a 400ms backend call, fills the range, and shows the show-loader mask while loading.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GVirtualScroller } from '../../../../src/components/ui/display/index.ts'
import type { VirtualScrollerLazyLoadEvent } from '../../../../src/components/ui/types/index.ts'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const total = 10000
const items = ref<(string | null)[]>(Array(total).fill(null))
const loading = ref(false)
const loaded = computed(() => items.value.filter(item => item !== null).length)
let lazyTimer: ReturnType<typeof setTimeout> | undefined

function onLazyLoad(event: VirtualScrollerLazyLoadEvent): void {
  if (lazyTimer) clearTimeout(lazyTimer)
  loading.value = true
  lazyTimer = setTimeout(() => {
    const next = [...items.value]
    for (let i = event.first; i <= Math.min(event.last, total - 1); i += 1) {
      if (next[i] === null) next[i] = `${t('项目', 'Item')} #${i + 1}`
    }
    items.value = next
    loading.value = false
    lazyTimer = undefined
  }, 400)
}
</script>
