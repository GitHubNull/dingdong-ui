<template>
  <div class="space-y-2">
    <GDataTable
      :value="virtualRows"
      scrollable
      scroll-height="360px"
      :virtual-scroller-options="virtualOptions"
      :table-style="{ minWidth: '40rem' }"
      row-hover
      @lazy-load="onLazyLoad"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-medium">{{ t('车辆虚拟滚动（500 条）', 'Virtual cars (500 rows)') }}</span>
          <span class="text-xs text-gray-500">
            {{ loading ? t('正在加载可视区间…', 'Loading visible range…') : t('已加载', 'Loaded') + ' ' + loadedCount + ' / ' + total }}
          </span>
        </div>
      </template>
      <GColumn field="vin" :header="t('车架号', 'Vin')" :style="{ width: '25%', height: '40px' }">
        <template #body="{ data }">
          <span v-if="data" class="font-mono text-xs">{{ data.vin }}</span>
          <span v-else class="inline-block h-3 w-20 animate-pulse rounded bg-gray-200" />
        </template>
      </GColumn>
      <GColumn field="brand" :header="t('品牌', 'Brand')" :style="{ width: '25%', height: '40px' }">
        <template #body="{ data }">
          <span v-if="data">{{ data.brand }}</span>
          <span v-else class="inline-block h-3 w-12 animate-pulse rounded bg-gray-200" />
        </template>
      </GColumn>
      <GColumn field="year" :header="t('年份', 'Year')" data-type="numeric" :style="{ width: '25%', height: '40px' }">
        <template #body="{ data }">
          <span v-if="data">{{ data.year }}</span>
          <span v-else class="inline-block h-3 w-8 animate-pulse rounded bg-gray-200" />
        </template>
      </GColumn>
      <GColumn field="color" :header="t('颜色', 'Color')" :style="{ width: '25%', height: '40px' }">
        <template #body="{ data }">
          <span v-if="data">{{ data.color }}</span>
          <span v-else class="inline-block h-3 w-12 animate-pulse rounded bg-gray-200" />
        </template>
      </GColumn>
    </GDataTable>
    <p class="text-xs text-gray-500">
      {{ t('对齐官方 Virtual Scroll Lazy：virtual-scroller-options = { itemSize: 40, lazy: true, numToleratedItems: 10 }，滚动发 @lazy-load，按可视区间以 120ms 延迟把 500 行本地数据回填到占位数组。', 'Official Virtual Scroll Lazy: virtual-scroller-options = { itemSize: 40, lazy: true, numToleratedItems: 10 }; scrolling emits @lazy-load and the visible range is filled from 500 local rows after a 120ms delay.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { i18n } from '../../../../src/i18n'
import { GColumn, GDataTable } from '../../../../src/components/ui/display/index.ts'
import type { VirtualScrollerProps } from '../../../../src/components/ui/types/index.ts'
import { createVehicles, type VehicleItem } from '../shared/data'

const locale = computed(() => i18n.global.locale.value)
function t(zh: string, en: string): string {
  return locale.value === 'zh-CN' ? zh : en
}

const source = createVehicles(500)
const total = source.length
const virtualOptions: Partial<VirtualScrollerProps> = { itemSize: 40, lazy: true, numToleratedItems: 10 }
const virtualRows = ref<(VehicleItem | null)[]>(Array.from({ length: total }, () => null))
const loading = ref(false)
const loadedCount = computed(() => virtualRows.value.filter(Boolean).length)

let timer: ReturnType<typeof setTimeout> | null = null

function onLazyLoad(event: { first: number; last: number }): void {
  let missing = false
  for (let i = event.first; i <= event.last; i += 1) {
    if (i >= 0 && i < total && !virtualRows.value[i]) {
      missing = true
      break
    }
  }
  if (!missing) return
  loading.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    const next = [...virtualRows.value]
    for (let i = event.first; i <= event.last; i += 1) {
      if (i >= 0 && i < total && !next[i]) next[i] = source[i]
    }
    virtualRows.value = next
    loading.value = false
  }, 120)
}

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>
