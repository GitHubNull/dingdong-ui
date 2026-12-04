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
import { useDensity } from '../../../composables/useDensity'

const { t } = useI18n()
const slots = useSlots()

const props = withDefaults(defineProps<VirtualScrollerProps>(), {
  items: null,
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

const { tokens, densityStyle } = useDensity(() => props.density, 'container', 'g-virtual-scroller')
const isBoth = computed(() => props.orientation === 'both')
const effectiveSize = computed(() => props.itemSize ?? tokens.value?.rowHeight ?? 0)
// 二维元组始终为 [height, width]，横向虚拟化以 width 为主轴。
const mainSize = computed(() => (Array.isArray(effectiveSize.value)
  ? effectiveSize.value[props.orientation === 'horizontal' ? 1 : 0] : effectiveSize.value) || 0)
const crossSize = computed(() => (Array.isArray(effectiveSize.value)
  ? effectiveSize.value[props.orientation === 'horizontal' ? 0 : 1] : effectiveSize.value) || 0)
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
  return [densityStyle.value, style, props.style]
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
    viewportSize: viewportSize.value || parseSize(props.orientation === 'horizontal' ? props.scrollWidth : props.scrollHeight),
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
    odd: index % 2 !== 0,
    itemSize: effectiveSize.value,
    rowHeight: props.orientation === 'horizontal' ? crossSize.value : mainSize.value,
    rowStyle: itemStyle.value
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
  measureViewport()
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

const effectiveViewport = computed(() => viewportSize.value || parseSize(
  props.orientation === 'horizontal' ? props.scrollWidth : props.scrollHeight
))
function setOffset(offset: number): void {
  const el = containerRef.value
  if (!el) return
  scrollOffset.value = Math.max(0, Math.min(offset, numItems.value * mainSize.value - effectiveViewport.value))
  if (props.orientation === 'horizontal') el.scrollLeft = scrollOffset.value
  else el.scrollTop = scrollOffset.value
  emitLazyLoad()
}
function scrollToIndex(index: number): void {
  setOffset(Math.max(0, index) * mainSize.value)
}
defineExpose({ scrollToIndex })

watch([numItems, mainSize], ([, size], [oldCount, oldSize]) => {
  const oldMax = Math.max(0, oldCount * oldSize - effectiveViewport.value)
  const atBottom = oldMax > 0 && scrollOffset.value >= oldMax - 1
  const first = oldSize > 0 ? Math.floor(scrollOffset.value / oldSize) : 0
  setOffset(atBottom ? numItems.value * size : first * size)
}, { flush: 'post' })
watch(() => [props.items, props.numToleratedItems, props.lazy, props.step], emitLazyLoad)
watch(() => [props.orientation, props.scrollHeight, props.scrollWidth], () => {
  measureViewport()
  setOffset(scrollOffset.value)
}, { flush: 'post' })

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

.g-virtual-scroller__content,
.g-virtual-scroller__row,
.g-virtual-scroller__item,
.g-virtual-scroller__cell {
  @apply box-border;
}

.g-virtual-scroller__item,
.g-virtual-scroller__cell {
  flex-shrink: 0;
  padding: var(--g-virtual-scroller-density-py, 0px) var(--g-virtual-scroller-density-px, 0px);
}

.g-virtual-scroller--horizontal .g-virtual-scroller__content {
  display: flex;
}
.g-virtual-scroller__loader {
  gap: var(--g-virtual-scroller-density-gap, 0px);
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
