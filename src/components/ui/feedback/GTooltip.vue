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
          <div class="g-tooltip__layout">
            <div v-if="hasIcon" class="g-tooltip__icon" :style="iconAndTitleColor ? { color: iconAndTitleColor } : undefined">
              <slot name="icon">
                <component :is="resolvedIcon" :size="16" />
              </slot>
            </div>
            <div class="g-tooltip__main">
              <div v-if="hasTitle" class="g-tooltip__title" :style="iconAndTitleColor ? { color: iconAndTitleColor } : undefined">
                <slot name="title">{{ title }}</slot>
              </div>
              <div class="g-tooltip__content">
                <slot name="body">
                  <slot name="content">{{ body ?? content }}</slot>
                </slot>
              </div>
            </div>
          </div>
          <div v-if="arrow" class="g-tooltip__arrow" :style="arrowStyle"></div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onBeforeUnmount, useSlots } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import type { TooltipProps } from '../types/feedback'

const props = withDefaults(defineProps<TooltipProps>(), {
  placement: 'top',
  trigger: 'hover',
  disabled: false,
  arrow: true,
  delay: 100,
  hideDelay: 100,
  duration: 'persistent',
  transitionDuration: 200
})

const emit = defineEmits<{
  show: []
  hide: []
  'visible-change': [value: boolean]
}>()

const { densityStyle } = useDensity(() => props.density, 'control', 'g-tooltip')
const tooltipRef = ref<HTMLElement>()
const tooltipContentRef = ref<HTMLElement>()
const visible = ref(false)
const tooltipStyle = ref<Record<string, string>>({})

let showTimer: number | null = null
let hideTimer: number | null = null
let durationTimer: number | null = null

const slots = useSlots()
const hasIcon = computed(() => Boolean(props.icon || slots.icon))
const hasTitle = computed(() => Boolean(props.title || slots.title))

const resolvedIcon = computed(() => {
  if (!props.icon) return null
  return typeof props.icon === 'string' ? resolveFasIcon(props.icon) : props.icon
})

const tooltipClasses = computed(() => {
  const baseClasses = [
    'g-tooltip__popup',
    'fixed z-[2500] px-2 py-1 text-sm text-white bg-gray-900 rounded shadow-lg max-w-xs'
  ]
  return baseClasses.join(' ')
})

const popupStyle = computed(() => {
  const style: Record<string, string | number> = { ...densityStyle.value, ...tooltipStyle.value }
  style['--g-tooltip-transition-duration'] = `${Math.max(0, props.transitionDuration)}ms`
  if (props.width !== undefined) {
    style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
    style.maxWidth = '95vw'
  }
  if (props.backgroundColor) {
    style.backgroundColor = props.backgroundColor
    style.backgroundImage = 'none'
  }
  if (props.textColor) style.color = props.textColor
  if (props.fontSize !== undefined) {
    style.fontSize = typeof props.fontSize === 'number' ? `${props.fontSize}px` : props.fontSize
  }
  return style
})

const iconAndTitleColor = computed(() => props.foregroundColor || props.textColor)

const arrowStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.backgroundColor) {
    style.backgroundColor = props.backgroundColor
    style.backgroundImage = 'none'
  }
  return style
})

const clearDurationTimer = () => {
  if (durationTimer !== null) clearTimeout(durationTimer)
  durationTimer = null
}

const clearTimers = () => {
  if (showTimer !== null) clearTimeout(showTimer)
  if (hideTimer !== null) clearTimeout(hideTimer)
  showTimer = hideTimer = null
  clearDurationTimer()
}

const scheduleAutoHide = () => {
  clearDurationTimer()
  if (typeof props.duration === 'number' && props.duration > 0) {
    durationTimer = window.setTimeout(() => {
      durationTimer = null
      close()
    }, props.duration)
  }
}

const close = () => {
  clearTimers()
  visible.value = false
}

const openNow = () => {
  clearTimers()
  if (props.disabled) return
  visible.value = true
  nextTick(updatePosition)
  scheduleAutoHide()
}

const showTooltip = () => {
  if (hideTimer !== null) clearTimeout(hideTimer)
  hideTimer = null
  clearDurationTimer()
  if (props.disabled || visible.value || showTimer !== null) return
  showTimer = window.setTimeout(() => {
    showTimer = null
    if (props.disabled) return
    visible.value = true
    nextTick(updatePosition)
    scheduleAutoHide()
  }, Math.max(0, props.delay))
}

const hideTooltip = () => {
  clearTimers()
  const delayMs = Math.max(0, props.hideDelay)
  if (delayMs === 0) {
    visible.value = false
    return
  }
  hideTimer = window.setTimeout(() => {
    hideTimer = null
    visible.value = false
  }, delayMs)
}

const handleClick = () => {
  if (props.trigger !== 'click' || props.disabled) return
  if (visible.value || showTimer !== null) close()
  else showTooltip()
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

  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight
  }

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

watch(visible, value => {
  emit('visible-change', value)
  if (value) emit('show')
  else emit('hide')
})
watch(() => [props.disabled, props.trigger], close)
watch(() => props.duration, () => {
  if (visible.value) scheduleAutoHide()
})
watch(() => [props.placement, props.width, props.content, props.body, props.title, props.fontSize, densityStyle.value], () => nextTick(updatePosition))

onMounted(() => {
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', updatePosition, true)
  document.addEventListener('click', outsideClick)
})

onBeforeUnmount(() => {
  clearTimers()
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
  document.removeEventListener('click', outsideClick)
})

defineExpose({ visible, showTooltip, hideTooltip, close })
</script>

<style scoped>
.g-tooltip {
  @apply inline-block;
}

.g-tooltip__popup {
  @apply pointer-events-none;
  padding: var(--g-tooltip-density-py, 4px) var(--g-tooltip-density-px, 8px);
}

.g-tooltip__layout {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.g-tooltip__icon {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  margin-top: 1px;
}

.g-tooltip__main {
  min-width: 0;
  flex: 1;
}

.g-tooltip__title {
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 2px;
}

.g-tooltip__title:last-child {
  margin-bottom: 0;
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

.tooltip-enter-active,
.tooltip-leave-active {
  transition: all var(--g-tooltip-transition-duration, 0.2s) ease;
}

.tooltip-enter-from,
.tooltip-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
