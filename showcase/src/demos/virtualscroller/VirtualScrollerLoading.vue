<template>
  <div class="space-y-2">
    <div class="flex justify-center">
      <button type="button" :class="btnClass" @click="toggleLoading">
        {{ loading ? t('加载中…（点击结束）', 'Loading… (click to finish)') : t('模拟加载', 'Simulate Loading') }}
      </button>
    </div>
    <div class="flex flex-wrap justify-center gap-8">
      <div>
        <span class="mb-2 block text-sm font-bold">Modal</span>
        <GVirtualScroller
          :items="items"
          :item-size="50"
          :delay="250"
          show-loader
          :loading="loading"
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
      <div>
        <span class="mb-2 block text-sm font-bold">Skeleton</span>
        <GVirtualScroller
          :items="items"
          :item-size="50"
          :delay="250"
          show-loader
          :loading="loading"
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
          <template #loader="{ options }">
            <div
              class="flex items-center p-2"
              :class="{ 'bg-gray-100': options.odd }"
              style="height: 50px"
            >
              <div
                class="h-4 animate-pulse rounded bg-gray-200"
                :style="{ width: options.even ? '60%' : '50%' }"
              />
            </div>
          </template>
        </GVirtualScroller>
      </div>
    </div>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Loading：show-loader + loading 默认以 Modal 遮罩阻塞 UI；提供 loader 插槽后改为骨架行占位（options.odd 控制斑马纹），delay=250 减少滚动闪烁。', 'Official Loading: show-loader + loading blocks the UI with a modal by default; adding the loader slot swaps in skeleton rows (options.odd drives striping) and delay=250 avoids flicker while scrolling.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GVirtualScroller } from '../../../../src/components/ui/display/index.ts'
import { btnClass } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const items = computed(() =>
  Array.from({ length: 10000 }, (_, i) => `${t('项目', 'Item')} #${i + 1}`)
)
const loading = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function toggleLoading(): void {
  loading.value = !loading.value
  if (timer) clearTimeout(timer)
  if (loading.value) {
    timer = setTimeout(() => {
      loading.value = false
      timer = undefined
    }, 1500)
  }
}
</script>
