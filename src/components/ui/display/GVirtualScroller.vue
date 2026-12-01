<template>
  <div
    :id="id"
    ref="containerRef"
    :class="rootClasses"
    :style="rootStyle"
    :tabindex="tabindex"
    @scroll.passive="onScroll"
  >
    <div class="g-virtual-scroller__content" :style="contentStyle">
      <!-- 二维网格：行虚拟 + 横向原生滚动 -->
      <template v-if="orientation === 'both'">
        <div
          v-for="rowIndex in renderedIndices"
          :key="rowIndex"
          class="g-virtual-scroller__row"
          :style="{ height: `${mainSize}px` }"
        >
          <div
            v-for="(cell, cellIndex) in rowItems(rowIndex)"
            :key="cellIndex"
            class="g-virtual-scroller__cell"
            :style="{ width: `${crossSize}px` }"
          >
            <slot name="item" :item="cell" :options="optionsFor(rowIndex)" />
          </div>
        </div>
      </template>
      <!-- 一维列表 -->
      <template v-else>
        <div
          v-for="itemIndex in renderedIndices"
          :key="itemIndex"
          class="g-virtual-scroller__item"
          :style="itemStyle"
        >
          <slot v-if="loaderActive" name="loader" :options="optionsFor(itemIndex)">
            <div class="g-virtual-scroller__skeleton" />
          </slot>
          <slot v-else name="item" :item="itemAt(itemIndex)" :options="optionsFor(itemIndex)" />
        </div>
      </template>
    </div>
    <div v-if="maskActive" class="g-virtual-scroller__loader" aria-busy="true">
      <RiLoader4Line class="g-virtual-scroller__loader-icon" size="28" />
      <span class="sr-only">{{ t('ui.virtualScroller.loading') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useSlots, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiLoader4Line } from '@remixicon/vue'
import type { VirtualScrollerLazyLoadEvent, VirtualScrollerProps } from '../types'
import { alignRangeToStep, computeVirtualRange, type VirtualRange } from './virtualRange'

const { t } = useI18n()
const slots = useSlots()

const props = withDefaults(defineProps<VirtualScrollerProps>(), {
  items: null,
  itemSize: 0,
  orientation: 'vertical',
  delay: 0,
  resizeDelay: 10,
  lazy: false,
  disabled: false,
  loaderDisabled: false,
  showLoader: false,
  showSpacer: true,
  loading: false,
  tabindex: 0,
  inline: false,
  step: 0,
  appendOnly: false,
  autoSize: false
})

const emit = defineEmits<{
  scroll: [event: Event]
  'lazy-load': [event: VirtualScrollerLazyLoadEvent]
}>()

const containerRef = ref<HTMLElement | null>(null)
const scrollOffset = ref(0)
const viewportSize = ref(0)
let delayTimer: ReturnType<typeof setTimeout> | undefined
let resizeTimer: ReturnType<typeof setTimeout> | undefined
let lastLazyRange: { first: number; last: number } | null = null

const isBoth = computed(() => props.orientation === 'both')
const mainSize = computed(() => (Array.isArray(props.itemSize) ? props.itemSize[0] : props.itemSize) || 0)
const crossSize = computed(() => (Array.isArray(props.itemSize) ? props.itemSize[1] : 0) || 0)
const numItems = computed(() => props.items?.length ?? 0)

const rootClasses = computed(() => [
  'g-virtual-scroller',
  `g-virtual-scroller--${props.orientation}`,
  {
    'g-virtual-scroller--inline': props.inline,
    'g-virtual-scroller--disabled': props.disabled
  },
  props.class
])

const parseSize = (size?: string): number => {
  if (!size) return 0
  const parsed = Number.parseFloat(size)
  return Number.isNaN(parsed) ? 0 : parsed
}

const rootStyle = computed(() => {
  const style: Record<string, any> = {
    overflow: 'auto',
    position: 'relative'
  }
  if (props.scrollHeight) style.height = props.autoSize ? 'auto' : props.scrollHeight
  if (props.autoSize && props.scrollHeight) style.maxHeight = props.scrollHeight
  if (props.scrollWidth) style.width = props.scrollWidth
  return [style, props.style]
})

const range = computed<VirtualRange>(() => {
  if (props.disabled) {
    return {
      first: 0,
      last: numItems.value - 1,
      start: 0,
      end: numItems.value,
      paddingStart: 0,
      paddingEnd: 0,
      totalSize: numItems.value * mainSize.value
    }
  }
  const computedRange = computeVirtualRange({
    scrollOffset: scrollOffset.value,
    viewportSize: viewportSize.value || parseSize(props.scrollHeight),
    itemSize: mainSize.value,
    numItems: numItems.value,
    numToleratedItems: props.numToleratedItems
  })
  if (props.appendOnly && computedRange.last >= computedRange.first) {
    return { ...computedRange, first: 0, start: 0, paddingStart: 0 }
  }
  return computedRange
})

const renderedIndices = computed(() => {
  const { first, last } = range.value
  if (last < first) return []
  return Array.from({ length: last - first + 1 }, (_, i) => first + i)
})

const loaderActive = computed(() => props.showLoader && props.loading && !props.loaderDisabled && !!slots.loader)
const maskActive = computed(() => props.showLoader && props.loading && !props.loaderDisabled && !slots.loader)

const contentStyle = computed(() => {
  if (!props.showSpacer || props.disabled) return {}
  if (props.orientation === 'horizontal') {
    return {
      display: 'flex',
      flexDirection: 'row' as const,
      paddingLeft: `${range.value.paddingStart}px`,
      paddingRight: `${range.value.paddingEnd}px`,
      minWidth: `${range.value.totalSize}px`
    }
  }
  const style: Record<string, string> = {
    paddingTop: `${range.value.paddingStart}px`,
    paddingBottom: `${range.value.paddingEnd}px`
  }
  if (isBoth.value) {
    const maxCols = Math.max(0, ...(props.items ?? []).map(row => (Array.isArray(row) ? row.length : 0)))
    style.width = `${maxCols * crossSize.value}px`
  }
  return style
})

const itemStyle = computed(() =>
  props.orientation === 'horizontal' ? { width: `${mainSize.value}px` } : { height: `${mainSize.value}px` }
)

function itemAt(index: number): any {
  return props.items?.[index]
}

function rowItems(index: number): any[] {
  const row = props.items?.[index]
  return Array.isArray(row) ? row : []
}

function optionsFor(index: number) {
  return {
    index,
    first: range.value.first,
    last: range.value.last,
    count: numItems.value,
    even: index % 2 === 0,
    odd: index % 2 !== 0
  }
}

function measureViewport(): void {
  const el = containerRef.value
  if (!el) return
  viewportSize.value = props.orientation === 'horizontal' ? el.clientWidth : el.clientHeight
}

function applyScroll(): void {
  const el = containerRef.value
  if (!el) return
  scrollOffset.value = props.orientation === 'horizontal' ? el.scrollLeft : el.scrollTop
  emitLazyLoad()
}

function onScroll(event: Event): void {
  emit('scroll', event)
  if (props.delay > 0) {
    if (delayTimer) clearTimeout(delayTimer)
    delayTimer = setTimeout(applyScroll, props.delay)
  } else {
    applyScroll()
  }
}

function onWindowResize(): void {
  if (resizeTimer) clearTimeout(resizeTimer)
  resizeTimer = setTimeout(measureViewport, props.resizeDelay)
}

function emitLazyLoad(): void {
  if (!props.lazy) return
  let { first, last } = range.value
  if (last < first) return
  if (props.step > 0) {
    const aligned = alignRangeToStep(range.value, props.step, numItems.value)
    first = aligned.first
    last = aligned.last
  }
  if (lastLazyRange && lastLazyRange.first === first && lastLazyRange.last === last) return
  lastLazyRange = { first, last }
  emit('lazy-load', { first, last })
}

watch(
  () => [props.items, props.itemSize, props.numToleratedItems],
  () => {
    emitLazyLoad()
  }
)

onMounted(() => {
  measureViewport()
  emitLazyLoad()
  window.addEventListener('resize', onWindowResize)
})
onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)
  if (delayTimer) clearTimeout(delayTimer)
  if (resizeTimer) clearTimeout(resizeTimer)
})
</script>

<style scoped>
.g-virtual-scroller {
  @apply relative border-0;
}

.g-virtual-scroller--inline {
  @apply inline-block;
}

.g-virtual-scroller__row {
  @apply flex flex-row;
}

.g-virtual-scroller__item,
.g-virtual-scroller__cell {
  @apply box-border;
}

.g-virtual-scroller__skeleton {
  @apply h-full w-full bg-gray-100 animate-pulse rounded;
}

.g-virtual-scroller__loader {
  @apply absolute inset-0 flex items-center justify-center bg-white/70 z-10;
}

.g-virtual-scroller__loader-icon {
  @apply animate-spin text-blue-600;
}
</style>
