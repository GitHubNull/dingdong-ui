<template>
  <label :class="wrapperClasses" :style="densityStyle" :data-density="density">
    <input
      type="checkbox"
      :checked="modelValue"
      :disabled="disabled || loading"
      class="sr-only"
      @change="handleChange"
    />
    
    <div :class="switchClasses" :style="{ backgroundColor: modelValue ? checkedColor : uncheckedColor }">
      <div :class="[thumbClasses, { 'g-switch__thumb--checked': modelValue }]">
        <!-- Loading icon -->
        <RiLoader4Line
          v-if="loading"
          :size="iconSize"
          class="g-switch__loading-icon"
        />

        <!-- Check/Cross icons -->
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
    
    <span v-if="$slots.default" class="g-switch__label">
      <slot></slot>
    </span>
  </label>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isControlDisabled } from './controlState'
import { RiLoader4Line } from '@remixicon/vue'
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
  checkedIcon?: string
  uncheckedIcon?: string
  checkedColor?: string
  uncheckedColor?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false,
  size: 'medium'
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-switch')

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  change: [value: boolean]
}>()

const wrapperClasses = computed(() => {
  const baseClasses = [
    'g-switch-wrapper',
    'inline-flex items-center gap-2 cursor-pointer'
  ]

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

  // Size classes
  const sizeClasses = {
    small: 'w-8 h-4',
    medium: 'w-10 h-5',
    large: 'w-12 h-6'
  }

  // State classes
  baseClasses.push(props.modelValue ? 'bg-primary-500' : 'bg-gray-300')

  if (props.disabled) {
    baseClasses.push('opacity-50')
  } else {
    baseClasses.push('focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-opacity-20')
  }

  return [
    ...baseClasses,
    sizeClasses[props.size]
  ].join(' ')
})

const thumbClasses = computed(() => {
  const baseClasses = [
    'g-switch__thumb',
    'bg-white rounded-full shadow ring-1 ring-black/5 transition-transform duration-200 flex shrink-0 items-center justify-center'
  ]

  // Size classes
  const sizeClasses = {
    small: 'w-3 h-3',
    medium: 'w-4 h-4',
    large: 'w-5 h-5'
  }

  // 滑轨已用 p-0.5 留出内边距，位移量 = 轨道宽 - 内边距 - 圆点宽
  const positionClasses = {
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

const switchIcon = computed<Component | null>(() => {
  return resolveFasIcon(props.modelValue ? props.checkedIcon : props.uncheckedIcon)
})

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
.g-switch-wrapper input:focus-visible + .g-switch {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
</style>