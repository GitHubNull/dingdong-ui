<template>
  <div class="g-number-input" :class="numberInputClasses" :style="densityStyle" :data-density="density">
    <button
      v-if="controls && controlsPosition === 'both'"
      type="button"
      class="g-number-input__control g-number-input__control--down"
      aria-label="−"
      :disabled="disabled || readonly || (min !== undefined && Number(inputValue) <= min)"
      @click="decrement"
      @mousedown="startRepeat(decrement)"
      @mouseup="stopRepeat"
      @mouseleave="stopRepeat"
    ><DdMinus size="12" /></button>
    <div v-if="$slots.prefix" class="g-number-input__prefix"><slot name="prefix" /></div>
    <input
      ref="inputRef"
      :value="inputValue"
      type="number"
      :class="inputClasses"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly || stepOnly"
      :min="min"
      :max="max"
      :step="step"
      @input="handleInput"
      @change="handleChange"
      @focus="handleFocus"
      @blur="handleBlur"
      @keydown="handleKeydown"
      @paste="stepOnly && $event.preventDefault()"
    />
    
    <div v-if="$slots.suffix" class="g-number-input__suffix"><slot name="suffix" /></div>
    <!-- 控制按钮 -->
    <div v-if="controls" class="g-number-input__controls">
      <button
        type="button"
        class="g-number-input__control g-number-input__control--up"
        aria-label="+"
        :disabled="disabled || readonly || (max !== undefined && Number(inputValue) >= max)"
        @click="increment"
        @mousedown="startRepeat(increment)"
        @mouseup="stopRepeat"
        @mouseleave="stopRepeat"
      >
        <DdPlus size="12" />
      </button>
      <button
        v-if="controlsPosition === 'right'"
        type="button"
        aria-label="−"
        class="g-number-input__control g-number-input__control--down"
        :disabled="disabled || readonly || (min !== undefined && Number(inputValue) <= min)"
        @click="decrement"
        @mousedown="startRepeat(decrement)"
        @mouseup="stopRepeat"
        @mouseleave="stopRepeat"
      >
        <DdMinus size="12" />
      </button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, useSlots, getCurrentInstance } from 'vue'
import { DdMinus, DdPlus } from '../icon/ddCompatIcons'
import {
  buildNumberInputClasses,
  buildNumberInputFieldClasses,
  formatNumericValue,
  getSteppedInputValue,
  parseNumericValue,
  shouldBlockStepOnlyKey
} from './numberInputUtils'
import { useRepeatAction } from './composables/useRepeatAction'
import { isControlDisabled } from './controlState'
import type { ControlDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'

interface Props {
  density?: ControlDensity
  modelValue?: number | string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  stepOnly?: boolean
  size?: 'small' | 'medium' | 'large'
  variant?: 'default' | 'bordered' | 'filled'
  min?: number
  max?: number
  step?: number
  precision?: number
  controls?: boolean
  controlsPosition?: 'right' | 'both'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  placeholder: '',
  disabled: false,
  readonly: false,
  stepOnly: false,
  size: 'medium',
  variant: 'default',
  step: 1,
  precision: undefined,
  controls: true,
  controlsPosition: 'right'
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-number-input')

const emit = defineEmits<{
  'update:modelValue': [value: number | undefined]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  change: [value: number | undefined]
  input: [value: number | undefined]
}>()

const inputRef = ref<HTMLInputElement>()
const inputValue = ref<string>('')
const isFocused = ref(false)

const { startRepeat, stopRepeat } = useRepeatAction()

const slots = useSlots()

const numberInputClasses = computed(() => {
  const classes = buildNumberInputClasses({
    size: props.size,
    variant: props.variant,
    disabled: props.disabled,
    readonly: props.readonly,
    focused: isFocused.value,
    controls: props.controls
  })
  if (slots.suffix) classes.push('g-number-input--with-suffix')
  if (props.controlsPosition === 'both') classes.push('g-number-input--both')
  if (slots.prefix || slots.suffix || (props.controls && props.controlsPosition === 'both')) classes.push('g-number-input--framed')
  return classes
})

const inputClasses = computed(() => buildNumberInputFieldClasses(props.controls, props.stepOnly))

// 格式化数值
const formatValue = (value: number | string | undefined): string =>
  formatNumericValue(value, props.precision)

// 解析数值
const parseValue = (value: string): number | undefined =>
  parseNumericValue(value, {
    min: props.min,
    max: props.max,
    precision: props.precision
  })

// 监听外部值变化
watch(
  () => props.modelValue,
  (newValue) => {
    inputValue.value = formatValue(newValue)
  },
  { immediate: true }
)

const instance = getCurrentInstance()!
const syncControlledValue = () => {
  const rawProps = instance.vnode.props ?? {}
  if (!('modelValue' in rawProps) && !('model-value' in rawProps)) return
  nextTick(() => {
    inputValue.value = formatValue(props.modelValue)
    if (inputRef.value) inputRef.value.value = inputValue.value
  })
}

// 事件处理
const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (props.disabled || props.readonly || props.stepOnly || isControlDisabled(target)) {
    target.value = inputValue.value
    return
  }
  inputValue.value = target.value
  
  const parsedValue = parseValue(target.value)
  emit('input', parsedValue)
}

const handleChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (props.disabled || props.readonly || props.stepOnly || isControlDisabled(target)) {
    target.value = inputValue.value
    return
  }
  const parsedValue = parseValue(target.value)
  
  // 格式化显示值
  inputValue.value = formatValue(parsedValue)
  
  emit('update:modelValue', parsedValue)
  emit('change', parsedValue)
  syncControlledValue()
}

const handleFocus = (event: FocusEvent) => {
  isFocused.value = true
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  isFocused.value = false
  
  // 失去焦点时重新格式化值
  const parsedValue = parseValue(inputValue.value)
  inputValue.value = formatValue(parsedValue)
  
  emit('blur', event)
}

const handleKeydown = (event: KeyboardEvent) => {
  // 上箭头增加
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    increment()
  }
  // 下箭头减少
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    decrement()
  } else if (props.stepOnly && shouldBlockStepOnlyKey(event)) {
    event.preventDefault()
  }
}

// 数值增减
const stepValue = (delta: number) => {
  if (props.disabled || props.readonly || (inputRef.value && isControlDisabled(inputRef.value))) return

  const formattedValue = getSteppedInputValue(inputValue.value, delta, {
    step: props.step || 1,
    min: props.min,
    max: props.max,
    precision: props.precision
  })
  if (formattedValue === undefined) return

  inputValue.value = formattedValue

  const parsedValue = parseValue(formattedValue)
  emit('update:modelValue', parsedValue)
  emit('change', parsedValue)
  syncControlledValue()
}

const increment = () => stepValue(props.step || 1)

const decrement = () => stepValue(-(props.step || 1))

// 公开的方法
const focus = () => {
  nextTick(() => {
    inputRef.value?.focus()
  })
}

const blur = () => {
  inputRef.value?.blur()
}

const select = () => {
  inputRef.value?.select()
}

defineExpose({
  focus,
  blur,
  select
})
</script>

<style scoped src="./GNumberInput.styles.css"></style>
