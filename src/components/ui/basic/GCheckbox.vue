<template>
  <div class="g-checkbox-wrapper" :class="`g-checkbox--${size}`" :style="densityStyle" :data-density="density">
    <label :class="labelClasses">
      <input
        :id="checkboxId"
        ref="checkboxRef"
        type="checkbox"
        :class="checkboxClasses"
        :checked="modelValue"
        :disabled="disabled"
        :aria-checked="indeterminate ? 'mixed' : undefined"
        @change="handleChange"
        @focus="handleFocus"
        @blur="handleBlur"
      />
      <span v-if="$slots.default" class="g-checkbox__label-text">
        <slot />
      </span>
      <span v-else-if="label" class="g-checkbox__label-text">
        {{ label }}
      </span>
    </label>
    <span v-if="error" class="g-checkbox__error-message">
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { isControlDisabled } from './controlState'
import type { ControlDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'

interface Props {
  density?: ControlDensity
  modelValue?: boolean
  label?: string
  disabled?: boolean
  error?: string
  size?: 'small' | 'medium' | 'large'
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
  indeterminate?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
  size: 'medium',
  variant: 'primary',
  indeterminate: false
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-checkbox')

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  change: [value: boolean]
}>()

const checkboxRef = ref<HTMLInputElement>()
const checkboxId = computed(() => `g-checkbox-${Math.random().toString(36).substr(2, 9)}`)

// 原生 indeterminate 只能经 DOM 属性设置
watch(
  () => props.indeterminate,
  value => {
    if (checkboxRef.value) checkboxRef.value.indeterminate = value
  }
)
onMounted(() => {
  if (checkboxRef.value) checkboxRef.value.indeterminate = props.indeterminate
})

const labelClasses = computed(() => {
  const baseClasses = ['flex', 'items-start', 'gap-2', 'cursor-pointer']
  
  if (props.disabled) {
    baseClasses.push('opacity-50', 'cursor-not-allowed')
  }
  
  return baseClasses
})

const checkboxClasses = computed(() => {
  const baseClasses = ['rounded', 'border-2', 'transition-all', 'duration-200', 'focus:ring-2', 'focus:ring-offset-1']
  
  // Size classes
  const sizeClasses = {
    small: ['w-4', 'h-4'],
    medium: ['w-5', 'h-5'],
    large: ['w-6', 'h-6']
  }
  
  // Variant classes
  // 原生 checkbox 的选中色只能通过 accent-color 生效，text-* 对原生控件无效
  const variantClasses = {
    default: ['border-gray-300', 'accent-gray-600', 'focus:ring-gray-500'],
    primary: ['border-gray-300', 'accent-primary-600', 'focus:ring-primary-500'],
    success: ['border-gray-300', 'accent-success-600', 'focus:ring-success-500'],
    warning: ['border-gray-300', 'accent-warning-600', 'focus:ring-warning-500'],
    danger: ['border-gray-300', 'accent-danger-600', 'focus:ring-danger-500']
  }
  
  // Error state
  if (props.error) {
    baseClasses.push('border-danger-500', 'accent-danger-500', 'focus:ring-danger-500')
  } else {
    baseClasses.push(...variantClasses[props.variant])
  }
  
  // Disabled state
  if (props.disabled) {
    baseClasses.push('cursor-not-allowed')
  }
  
  return [
    ...baseClasses,
    ...sizeClasses[props.size]
  ]
})

const handleChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = target.checked
  target.checked = props.modelValue
  target.indeterminate = props.indeterminate
  if (props.disabled || isControlDisabled(target)) return
  emit('update:modelValue', value)
  emit('change', value)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const focus = () => {
  checkboxRef.value?.focus()
}

defineExpose({ focus })
</script>

<style scoped>
.g-checkbox-wrapper {
  @apply flex flex-col gap-1;
}

.g-checkbox__label-text {
  @apply text-sm text-gray-700 select-none;
}

.g-checkbox__error-message {
  @apply text-xs text-danger-500 ml-7;
}
.g-checkbox-wrapper[data-density] { gap: var(--g-checkbox-density-gap); --g-checkbox-box-size: 20px; }
.g-checkbox--small[data-density] { --g-checkbox-box-size: 16px; }
.g-checkbox--large[data-density] { --g-checkbox-box-size: 24px; }
.g-checkbox-wrapper[data-density] > label {
  box-sizing: border-box;
  min-height: var(--g-checkbox-density-min-height);
  padding: var(--g-checkbox-density-py) var(--g-checkbox-density-px);
  gap: var(--g-checkbox-density-gap);
  align-items: center;
}
.g-checkbox-wrapper[data-density] input { flex-shrink: 0; }
.g-checkbox-wrapper[data-density] .g-checkbox__error-message {
  margin-left: calc(var(--g-checkbox-density-px) + var(--g-checkbox-box-size) + var(--g-checkbox-density-gap));
}
</style>