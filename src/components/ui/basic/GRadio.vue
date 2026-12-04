<template>
  <div class="g-radio-wrapper" :class="`g-radio--${size}`" :style="densityStyle" :data-density="density">
    <label :class="labelClasses">
      <input
        :id="radioId"
        ref="radioRef"
        type="radio"
        :class="radioClasses"
        :value="value"
        :checked="modelValue === value"
        :disabled="disabled"
        :name="name"
        @change="handleChange"
        @focus="handleFocus"
        @blur="handleBlur"
      />
      <span v-if="$slots.default" class="g-radio__label-text">
        <slot />
      </span>
      <span v-else-if="label" class="g-radio__label-text">
        {{ label }}
      </span>
    </label>
    <span v-if="error" class="g-radio__error-message">
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { isControlDisabled } from './controlState'
import { registerRadio, restoreRadioGroup, unregisterRadio, type RadioGroupEntry } from './radioGroupRegistry'
import type { ControlDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'

interface Props {
  density?: ControlDensity
  modelValue?: string | number | boolean
  value: string | number | boolean
  label?: string
  name?: string
  disabled?: boolean
  error?: string
  size?: 'small' | 'medium' | 'large'
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  size: 'medium',
  variant: 'primary'
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-radio')

const emit = defineEmits<{
  'update:modelValue': [value: string | number | boolean]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  change: [value: string | number | boolean]
}>()

const radioRef = ref<HTMLInputElement>()
const radioId = computed(() => `g-radio-${Math.random().toString(36).substr(2, 9)}`)

// 同名 radio 组注册表：受控拒绝时恢复组内之前选中项的原生状态
const groupEntry: RadioGroupEntry = { el: undefined, isChecked: () => props.modelValue === props.value }
watch(radioRef, el => { groupEntry.el = el ?? undefined }, { immediate: true, flush: 'sync' })
if (props.name) registerRadio(props.name, groupEntry)
onBeforeUnmount(() => { if (props.name) unregisterRadio(props.name, groupEntry) })
const restoreGroup = () => { if (props.name) restoreRadioGroup(props.name) }

const labelClasses = computed(() => {
  const baseClasses = ['flex', 'items-start', 'gap-2', 'cursor-pointer']
  
  if (props.disabled) {
    baseClasses.push('opacity-50', 'cursor-not-allowed')
  }
  
  return baseClasses
})

const radioClasses = computed(() => {
  const baseClasses = ['rounded-full', 'border-2', 'transition-all', 'duration-200', 'focus:ring-2', 'focus:ring-offset-1']
  
  // Size classes
  const sizeClasses = {
    small: ['w-4', 'h-4'],
    medium: ['w-5', 'h-5'],
    large: ['w-6', 'h-6']
  }
  
  // Variant classes
  // 原生 radio 的选中色只能通过 accent-color 生效，text-* 对原生控件无效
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
  const checked = target.checked
  target.checked = props.modelValue === props.value
  restoreGroup()
  if (props.disabled || isControlDisabled(target)) return
  if (checked) {
    emit('update:modelValue', props.value)
    emit('change', props.value)
  }
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const focus = () => {
  radioRef.value?.focus()
}

defineExpose({ focus })
</script>

<style scoped>
.g-radio-wrapper {
  @apply flex flex-col gap-1;
}

.g-radio__label-text {
  @apply text-sm text-gray-700 select-none;
}

.g-radio__error-message {
  @apply text-xs text-danger-500 ml-7;
}
.g-radio-wrapper[data-density] { gap: var(--g-radio-density-gap); --g-radio-box-size: 20px; }
.g-radio--small[data-density] { --g-radio-box-size: 16px; }
.g-radio--large[data-density] { --g-radio-box-size: 24px; }
.g-radio-wrapper[data-density] > label {
  box-sizing: border-box;
  min-height: var(--g-radio-density-min-height);
  padding: var(--g-radio-density-py) var(--g-radio-density-px);
  gap: var(--g-radio-density-gap);
  align-items: center;
}
.g-radio-wrapper[data-density] input { flex-shrink: 0; }
.g-radio-wrapper[data-density] .g-radio__error-message {
  margin-left: calc(var(--g-radio-density-px) + var(--g-radio-box-size) + var(--g-radio-density-gap));
}
</style>