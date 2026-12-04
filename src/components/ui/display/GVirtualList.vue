<template>
  <div
    ref="containerRef"
    class="g-virtual-list"
    :style="containerStyle"
    @scroll="onScroll"
  >
    <div class="spacer" :style="{ height: totalHeight + 'px' }">
      <div class="window" :style="{ transform: `translateY(${offsetY}px)` }">
        <template v-for="row in visibleSlots" :key="row.key">
          <div v-if="isActive" class="g-virtual-list__row" :style="rowStyle">
            <slot name="row" :item="row.item" :index="row.index" :row-height="rowHeight" :row-style="rowStyle" />
          </div>
          <slot v-else name="row" :item="row.item" :index="row.index" :row-height="rowHeight" :row-style="rowStyle" />
        </template>
      </div>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts" generic="T">
import { computed, onMounted, readonly, ref } from 'vue'

import { useVirtualRows } from '../../../composables/useVirtualRows'
import { useDensity } from '../../../composables/useDensity'
import type { ContainerDensity } from '../types/density'

interface Props {
  items: T[]
  itemKey: string | ((item: T, index: number) => string | number)
  density?: ContainerDensity
  rowHeight?: number
  height?: number | string
}

const props = defineProps<Props>()
const { tokens, densityStyle, isActive } = useDensity(() => props.density, 'container', 'g-virtual-list')

const containerRef = ref<HTMLElement>()
const rowHeight = computed(() => props.rowHeight ?? tokens.value?.rowHeight ?? 26)
// 固定外部步长；自定义内容需适配盒内可用空间，超高内容应显式提供 rowHeight。
const rowStyle = computed(() => ({ height: `${rowHeight.value}px`, boxSizing: 'border-box' as const }))
const {
  startIndex,
  endIndex,
  totalHeight,
  offsetY,
  onScroll,
  following,
  scrollToBottom,
  scrollToIndex,
  measure
} = useVirtualRows(computed(() => props.items.length), containerRef, rowHeight)

const containerStyle = computed(() => {
  return { ...densityStyle.value, height: typeof props.height === 'number' ? `${props.height}px` : props.height }
})

const visibleRows = computed(() => {
  const rows: Array<{ item: T; index: number }> = []
  const end = Math.min(endIndex.value, props.items.length)
  for (let index = startIndex.value; index < end; index++) {
    rows.push({ item: props.items[index], index })
  }
  return rows
})

const visibleSlots = computed(() =>
  visibleRows.value.map((row, index) => {
    let key: string | number = index
    if (typeof props.itemKey === 'function') {
      key = props.itemKey(row.item, row.index)
    } else if (row.item !== null && typeof row.item === 'object') {
      const value = (row.item as Record<string, unknown>)[props.itemKey]
      if (typeof value === 'string' || typeof value === 'number') key = value
    }
    return { ...row, key }
  })
)

onMounted(measure)

function isFollowing(): boolean {
  return following.value
}

defineExpose({ scrollToIndex, scrollToBottom, measure, isFollowing, following: readonly(following) })
</script>

<style scoped>
.g-virtual-list {
  @apply relative overflow-auto;
}

.g-virtual-list__row {
  padding: var(--g-virtual-list-density-py) var(--g-virtual-list-density-px);
}

.spacer {
  @apply relative w-full;
}

.window {
  @apply absolute inset-x-0 top-0;
}
</style>
