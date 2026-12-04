<template>
  <div 
    class="g-tooltip" 
    ref="tooltipRef"
    :style="densityStyle"
    @mouseenter="trigger === 'hover' && showTooltip()"
    @mouseleave="trigger === 'hover' && hideTooltip()"
    @click="handleClick"
  >
    <slot></slot>
    
    <Teleport to="body">
      <Transition name="tooltip">
        <div
          v-if="visible"
          ref="tooltipContentRef"
          :class="tooltipClasses"
          :style="popupStyle"
          :data-placement="placement"
          role="tooltip"
        >
          <div class="g-tooltip__content">
            <slot name="content">
              {{ content }}
            </slot>
          </div>
          <div v-if="arrow" class="g-tooltip__arrow"></div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onBeforeUnmount } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

interface Props {
  density?: ControlDensity
  content?: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  trigger?: 'hover' | 'click'
  disabled?: boolean
  arrow?: boolean
  delay?: number
  /** 弹层宽度（数字按 px）；长内容（如完整路径）用内联样式放宽 max-width */
  width?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  placement: 'top',
  trigger: 'hover',
  disabled: false,
  arrow: true,
  delay: 100
})

const { densityStyle } = useDensity(() => props.density, 'control', 'g-tooltip')
const tooltipRef = ref<HTMLElement>()
const tooltipContentRef = ref<HTMLElement>()
const visible = ref(false)
const tooltipStyle = ref<Record<string, string>>({})

let showTimer: number | null = null
let hideTimer: number | null = null

const tooltipClasses = computed(() => {
  const baseClasses = [
    'g-tooltip__popup',
    'fixed z-[2500] px-2 py-1 text-sm text-white bg-gray-900 rounded shadow-lg max-w-xs'
  ]

  return baseClasses.join(' ')
})

const popupStyle = computed(() => {
  const style: Record<string, string | number> = { ...densityStyle.value, ...tooltipStyle.value }
  if (props.width !== undefined) {
    style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
    style.maxWidth = '95vw'
  }
  return style
})

const clearTimers = () => {
  if (showTimer !== null) clearTimeout(showTimer)
  if (hideTimer !== null) clearTimeout(hideTimer)
  showTimer = hideTimer = null
}
const close = () => { clearTimers(); visible.value = false }
const showTooltip = () => {
  clearTimers()
  if (props.disabled || visible.value) return
  showTimer = window.setTimeout(() => {
    showTimer = null
    if (props.disabled) return
    visible.value = true
    nextTick(updatePosition)
  }, props.delay)
}
const hideTooltip = () => {
  clearTimers()
  hideTimer = window.setTimeout(() => { hideTimer = null; visible.value = false }, 100)
}
const handleClick = () => {
  if (props.trigger !== 'click' || props.disabled) return
  if (visible.value || showTimer !== null) close(); else showTooltip()
}
const outsideClick = (event: MouseEvent) => {
  if (props.trigger === 'click' && !tooltipRef.value?.contains(event.target as Node)) close()
}

const updatePosition = () => {
  if (!visible.value || !tooltipRef.value || !tooltipContentRef.value) return

  const triggerRect = tooltipRef.value.getBoundingClientRect()
  const tooltipRect = tooltipContentRef.value.getBoundingClientRect()
  
  let top = 0
  let left = 0

  switch (props.placement) {
    case 'top':
      top = triggerRect.top - tooltipRect.height - 8
      left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2
      break
    case 'bottom':
      top = triggerRect.bottom + 8
      left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2
      break
    case 'left':
      top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2
      left = triggerRect.left - tooltipRect.width - 8
      break
    case 'right':
      top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2
      left = triggerRect.right + 8
      break
  }

  // Viewport boundary checks
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight
  }

  // Adjust for viewport boundaries
  if (left < 8) left = 8
  if (left + tooltipRect.width > viewport.width - 8) {
    left = viewport.width - tooltipRect.width - 8
  }
  if (top < 8) top = 8
  if (top + tooltipRect.height > viewport.height - 8) {
    top = viewport.height - tooltipRect.height - 8
  }

  tooltipStyle.value = {
    top: `${top}px`,
    left: `${left}px`
  }
}
watch(() => [props.disabled, props.trigger], close)
watch(() => [props.placement, props.width, props.content, densityStyle.value], () => nextTick(updatePosition))
onMounted(() => {
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', updatePosition, true)
  document.addEventListener('click', outsideClick)
})
onBeforeUnmount(() => {
  close()
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
  document.removeEventListener('click', outsideClick)
})
</script>

<style scoped>
.g-tooltip {
  @apply inline-block;
}

.g-tooltip__popup {
  @apply pointer-events-none;
  padding: var(--g-tooltip-density-py, 4px) var(--g-tooltip-density-px, 8px);
}

.g-tooltip__content {
  @apply break-words;
}

.g-tooltip__arrow {
  @apply absolute w-2 h-2 bg-gray-900 transform rotate-45;
}

.g-tooltip__popup[data-placement="top"] > .g-tooltip__arrow { bottom: -4px; left: calc(50% - 4px); }
.g-tooltip__popup[data-placement="bottom"] > .g-tooltip__arrow { top: -4px; left: calc(50% - 4px); }
.g-tooltip__popup[data-placement="left"] > .g-tooltip__arrow { right: -4px; top: calc(50% - 4px); }
.g-tooltip__popup[data-placement="right"] > .g-tooltip__arrow { left: -4px; top: calc(50% - 4px); }

/* Transition animations */
.tooltip-enter-active,
.tooltip-leave-active {
  transition: all 0.2s ease;
}

.tooltip-enter-from,
.tooltip-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>