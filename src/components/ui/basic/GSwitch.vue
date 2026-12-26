<template>
  <span
    :class="wrapperClasses"
    :style="densityStyle"
    :data-density="density"
    :data-orientation="orientation"
  >
    <span
      v-if="hasActiveSide"
      class="g-switch__side g-switch__side--active"
      :class="sideClasses(modelValue)"
      :style="sideStyle(true)"
      @click="switchTo(true)"
    >
      <component
        :is="activeSideIcon"
        v-if="activeSideIcon"
        :size="sideIconSize"
        class="g-switch__side-icon"
      />
      <template v-else>{{ activeText }}</template>
    </span>

    <label class="g-switch__control" :class="{ 'flex-col': isVertical }">
      <input
        type="checkbox"
        :checked="modelValue"
        :disabled="disabled || loading"
        class="sr-only"
        @change="handleChange"
      />

      <div :class="switchClasses" :style="{ backgroundColor: modelValue ? checkedColor : uncheckedColor }">
        <div :class="[thumbClasses, { 'g-switch__thumb--checked': modelValue }]" :style="thumbStyle">
          <!-- Loading icon -->
          <DdLoader
            v-if="loading"
            :size="iconSize"
            class="g-switch__loading-icon"
          />

          <!-- Icon-as-thumb mode -->
          <component
            :is="thumbIcon"
            v-else-if="thumbIcon"
            :size="thumbIconSize"
            class="g-switch__thumb-icon"
          />

          <!-- Check/Cross icons inside the disc -->
          <template v-else-if="checkedIcon || uncheckedIcon">
            <component
              :is="switchIcon"
              v-if="switchIcon"
              :size="iconSize"
              class="g-switch__icon"
            />
          </template>
        </div>
      </div>

    </label>

    <span
      v-if="hasInactiveSide"
      class="g-switch__side g-switch__side--inactive"
      :class="sideClasses(!modelValue)"
      :style="sideStyle(false)"
      @click="switchTo(false)"
    >
      <component
        :is="inactiveSideIcon"
        v-if="inactiveSideIcon"
        :size="sideIconSize"
        class="g-switch__side-icon"
      />
      <template v-else>{{ inactiveText }}</template>
    </span>

    <span v-if="$slots.default" class="g-switch__label" @click="toggle">
      <slot></slot>
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isControlDisabled } from './controlState'
import { DdLoader } from '../icon/ddCompatIcons'
import { resolveFasIcon } from '../../../utils/fasIconMap'
import type { Component } from 'vue'
import type { ControlDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'

interface Props {
  density?: ControlDensity
  modelValue: boolean
  disabled?: boolean
  loading?: boolean
  size?: 'small' | 'medium' | 'large'
  orientation?: 'horizontal' | 'vertical'
  checkedIcon?: string
  uncheckedIcon?: string
  checkedColor?: string
  uncheckedColor?: string
  activeText?: string
  inactiveText?: string
  activeIcon?: string
  inactiveIcon?: string
  thumbShape?: 'circle' | 'square'
  checkedThumbColor?: string
  uncheckedThumbColor?: string
  activeColor?: string
  inactiveColor?: string
  checkedThumbIcon?: string
  uncheckedThumbIcon?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false,
  size: 'medium',
  orientation: 'horizontal',
  thumbShape: 'circle'
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-switch')

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  change: [value: boolean]
}>()

const isVertical = computed(() => props.orientation === 'vertical')

const wrapperClasses = computed(() => {
  const baseClasses = [
    'g-switch-wrapper',
    'inline-flex items-center gap-2 cursor-pointer'
  ]

  if (isVertical.value) {
    baseClasses.push('flex-col')
  }

  if (props.disabled) {
    baseClasses.push('cursor-not-allowed opacity-50')
  }

  return baseClasses.join(' ')
})

const switchClasses = computed(() => {
  const baseClasses = [
    'g-switch',
    'inline-flex items-center rounded-full p-0.5 transition-colors duration-200'
  ]

  // 竖排时轨道改列向排列：圆点停靠顶部（主轴起点），横向居中，translateY 位移口径与横向一致
  if (isVertical.value) {
    baseClasses.push('flex-col')
  }

  const horizontalSizes = {
    small: 'w-8 h-4',
    medium: 'w-10 h-5',
    large: 'w-12 h-6'
  }
  const verticalSizes = {
    small: 'h-8 w-4',
    medium: 'h-10 w-5',
    large: 'h-12 w-6'
  }

  baseClasses.push(props.modelValue ? 'bg-primary-500' : 'bg-gray-300')

  if (props.disabled) {
    baseClasses.push('opacity-50')
  } else {
    baseClasses.push('focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-opacity-20')
  }

  return [
    ...baseClasses,
    (isVertical.value ? verticalSizes : horizontalSizes)[props.size]
  ].join(' ')
})

const isIconThumb = computed(() => Boolean(props.checkedThumbIcon || props.uncheckedThumbIcon))

// 解析 hex/rgb 颜色亮度（0~1），无法解析返回 null
const parseLuminance = (color?: string): number | null => {
  if (!color) return null
  const text = color.trim()
  let r: number, g: number, b: number
  const hex = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map((c) => c + c).join('') : hex[1]
    r = parseInt(h.slice(0, 2), 16)
    g = parseInt(h.slice(2, 4), 16)
    b = parseInt(h.slice(4, 6), 16)
  } else {
    const rgb = text.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i)
    if (!rgb) return null
    r = Number(rgb[1])
    g = Number(rgb[2])
    b = Number(rgb[3])
  }
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

// 图标滑块默认色是否用深色：按当前轨道背景亮度自适应（浅轨道深图标、深轨道白图标）
const iconThumbPrefersDark = computed(() => {
  const trackColor = props.modelValue ? props.checkedColor : props.uncheckedColor
  const luminance = parseLuminance(trackColor)
  if (luminance === null) return !props.modelValue
  return luminance > 0.5
})

const thumbClasses = computed(() => {
  const baseClasses = [
    'g-switch__thumb',
    'transition-transform duration-200 flex shrink-0 items-center justify-center'
  ]

  if (isIconThumb.value) {
    // 默认图标色随轨道亮度自适应，显式 thumb 颜色配置优先
    baseClasses.push('bg-transparent', iconThumbPrefersDark.value ? 'text-gray-600' : 'text-white')
  } else {
    baseClasses.push('bg-white shadow ring-1 ring-black/5')
    baseClasses.push(props.thumbShape === 'square' ? 'rounded-none' : 'rounded-full')
  }

  const sizeClasses = {
    small: 'w-3 h-3',
    medium: 'w-4 h-4',
    large: 'w-5 h-5'
  }

  // 滑轨已用 p-0.5 留出内边距，位移量 = 轨道长 - 内边距 - 圆点宽
  const positionClasses = isVertical.value
    ? {
        small: props.modelValue ? 'translate-y-4' : 'translate-y-0',
        medium: props.modelValue ? 'translate-y-5' : 'translate-y-0',
        large: props.modelValue ? 'translate-y-6' : 'translate-y-0'
      }
    : {
        small: props.modelValue ? 'translate-x-4' : 'translate-x-0',
        medium: props.modelValue ? 'translate-x-5' : 'translate-x-0',
        large: props.modelValue ? 'translate-x-6' : 'translate-x-0'
      }

  return [
    ...baseClasses,
    sizeClasses[props.size],
    positionClasses[props.size]
  ].join(' ')
})

const iconSize = computed(() => (props.size === 'small' ? '10' : '12'))
const sideIconSize = computed(() => (props.size === 'small' ? '12' : '14'))
const thumbIconSize = computed(() => ({ small: '12', medium: '14', large: '16' })[props.size])

const switchIcon = computed<Component | null>(() => {
  return resolveFasIcon(props.modelValue ? props.checkedIcon : props.uncheckedIcon)
})

const thumbIcon = computed<Component | null>(() => {
  return resolveFasIcon(props.modelValue ? props.checkedThumbIcon : props.uncheckedThumbIcon)
})

const thumbStyle = computed(() => {
  const color = props.modelValue ? props.checkedThumbColor : props.uncheckedThumbColor
  if (!color) return undefined
  // 图标滑块模式下颜色染图标，底盘模式下染底盘
  return isIconThumb.value ? { color } : { backgroundColor: color }
})

const sideStyle = (isActiveSide: boolean) => {
  const color = isActiveSide ? props.activeColor : props.inactiveColor
  return color ? { color } : undefined
}

const activeSideIcon = computed<Component | null>(() => resolveFasIcon(props.activeIcon))
const inactiveSideIcon = computed<Component | null>(() => resolveFasIcon(props.inactiveIcon))

const hasActiveSide = computed(() => Boolean(activeSideIcon.value || props.activeText))
const hasInactiveSide = computed(() => Boolean(inactiveSideIcon.value || props.inactiveText))

const sideClasses = (isCurrent: boolean) => ({
  'g-switch__side--current': isCurrent,
  'g-switch__side--disabled': props.disabled || props.loading
})

const switchTo = (value: boolean) => {
  if (props.disabled || props.loading) return
  if (props.modelValue === value) return
  emit('update:modelValue', value)
  emit('change', value)
}

const toggle = () => {
  switchTo(!props.modelValue)
}

const handleChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const checked = target.checked
  target.checked = props.modelValue
  if (props.disabled || props.loading || isControlDisabled(target)) return
  emit('update:modelValue', checked)
  emit('change', checked)
}
</script>

<style scoped>
.g-switch__label {
  @apply text-sm text-gray-700 select-none;
}

.g-switch__control {
  @apply inline-flex items-center gap-2;
  cursor: inherit;
}

.g-switch__side {
  @apply text-sm text-gray-400 select-none cursor-pointer transition-colors duration-200 inline-flex items-center;
}

.g-switch__side--current {
  @apply text-gray-900;
}

.g-switch__side--disabled {
  @apply cursor-not-allowed;
}

.g-switch__icon {
  @apply text-xs text-gray-600;
}

.g-switch__loading {
  @apply text-xs text-gray-400;
}
.g-switch-wrapper[data-density] {
  min-height: var(--g-switch-density-min-height);
  padding: var(--g-switch-density-py) var(--g-switch-density-px);
  gap: var(--g-switch-density-gap);
  box-sizing: border-box;
  --g-switch-track-height: calc(var(--g-switch-density-min-height) - 8px);
}
.g-switch-wrapper[data-density] .g-switch {
  height: var(--g-switch-track-height);
  width: calc(var(--g-switch-track-height) * 2);
  flex-shrink: 0;
  box-sizing: border-box;
}
.g-switch-wrapper[data-density] .g-switch__thumb {
  width: calc(var(--g-switch-track-height) - 4px);
  height: calc(var(--g-switch-track-height) - 4px);
  transform: translateX(0);
}
.g-switch-wrapper[data-density] .g-switch__thumb--checked {
  transform: translateX(var(--g-switch-track-height));
}
.g-switch-wrapper[data-density][data-orientation='vertical'] {
  min-height: 0;
}
.g-switch-wrapper[data-density][data-orientation='vertical'] .g-switch {
  width: var(--g-switch-track-height);
  height: calc(var(--g-switch-track-height) * 2);
}
.g-switch-wrapper[data-density][data-orientation='vertical'] .g-switch__thumb {
  transform: translateY(0);
}
.g-switch-wrapper[data-density][data-orientation='vertical'] .g-switch__thumb--checked {
  transform: translateY(var(--g-switch-track-height));
}
.g-switch-wrapper input:focus-visible ~ .g-switch {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
</style>
