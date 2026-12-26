<template>
  <div class="g-textarea-wrapper" :style="densityStyle" :data-density="density">
    <label v-if="label" :for="textareaId" class="g-textarea__label">
      {{ label }}
    </label>
    <div v-if="mirrorMode" class="g-textarea__editor" :class="editorClasses" :style="editorStyle">
      <TextareaGutter
        v-if="showLineNumbers"
        :line-count="mirrorLineCount"
        :line-heights="mirror.lineHeights.value"
        :line-height="MIRROR_LINE_HEIGHT"
        :scroll-top="mirror.scrollTop.value"
      />
      <div ref="mainRef" class="g-textarea__main">
        <TextareaMirror
          :text="modelValue || ''"
          :show-invisible="showInvisible"
          :tab-size="tabSize"
          :scroll-top="mirror.scrollTop.value"
          :scroll-left="mirror.scrollLeft.value"
          :editor-width="mirror.editorWidth.value"
          :disabled="disabled"
        />
        <textarea
          :id="textareaId"
          ref="textareaRef"
          class="g-textarea__field"
          :class="fieldResizeClass"
          :value="modelValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :rows="rows"
          :maxlength="maxlength"
          @input="handleInput"
          @focus="handleFocus"
          @blur="handleBlur"
          @scroll="mirror.handleScroll"
        ></textarea>
      </div>
    </div>
    <div v-else class="g-textarea__container">
      <textarea
        :id="textareaId"
        ref="textareaRef"
        :class="textareaClasses"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :rows="rows"
        :maxlength="maxlength"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
      ></textarea>
      <div v-if="showCounter && maxlength !== undefined" class="g-textarea__counter">
        {{ (modelValue || '').length }} / {{ maxlength }}
      </div>
    </div>
    <div v-if="mirrorMode && showCounter && maxlength !== undefined" class="g-textarea__counter">
      {{ (modelValue || '').length }} / {{ maxlength }}
    </div>
    <span v-if="error" class="g-textarea__error-message">
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { isControlDisabled } from './controlState'
import type { ControlDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'
import TextareaGutter from './textarea/TextareaGutter.vue'
import TextareaMirror from './textarea/TextareaMirror.vue'
import { useTextareaMirror, TEXTAREA_MIRROR_LINE_HEIGHT } from './textarea/useTextareaMirror'
import { mirrorLines, normalizeMirrorText } from './textarea/mirrorPieces'

interface Props {
  density?: ControlDensity
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  error?: string
  rows?: number
  maxlength?: number
  showCounter?: boolean
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
  showLineNumbers?: boolean
  showInvisible?: boolean
  tabSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  readonly: false,
  rows: 3,
  showCounter: false,
  resize: 'vertical',
  showLineNumbers: false,
  showInvisible: false,
  tabSize: 4
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-textarea')

const MIRROR_LINE_HEIGHT = TEXTAREA_MIRROR_LINE_HEIGHT

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  input: [value: string]
}>()

const textareaRef = ref<HTMLTextAreaElement>()
const mainRef = ref<HTMLElement>()
const textareaId = computed(() => `g-textarea-${Math.random().toString(36).substr(2, 9)}`)

const mirrorMode = computed(() => props.showLineNumbers || props.showInvisible)
const mirrorLineCount = computed(() => mirrorLines(props.modelValue || '').length)

const mirror = useTextareaMirror({
  textareaRef,
  mainRef,
  getEnabled: () => mirrorMode.value,
  getText: () => props.modelValue || ''
})

const textareaClasses = computed(() => {
  const baseClasses = [
    'w-full', 'px-3', 'py-2', 'border', 'border-gray-300', 'rounded-lg', 'text-sm',
    'placeholder-gray-400', 'transition-all', 'duration-200', 'outline-none',
    'focus:border-primary-500', 'focus:ring-2', 'focus:ring-primary-500', 'focus:ring-opacity-20'
  ]

  // Resize classes
  const resizeClasses = {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize'
  }

  baseClasses.push(resizeClasses[props.resize])

  // Error state
  if (props.error) {
    baseClasses.push('border-danger-500', 'focus:border-danger-500', 'focus:ring-danger-500')
  }

  // Disabled state
  if (props.disabled) {
    baseClasses.push('bg-gray-50', 'text-gray-400', 'cursor-not-allowed')
  }

  // Readonly state
  if (props.readonly) {
    baseClasses.push('bg-gray-50')
  }

  return baseClasses
})

const editorClasses = computed(() => {
  const classes = [
    'border', 'rounded-lg', 'bg-white', 'transition-all', 'duration-200',
    'focus-within:ring-2', 'focus-within:ring-opacity-20'
  ]
  if (props.error) {
    classes.push('border-danger-500', 'focus-within:ring-danger-500')
  } else {
    classes.push('border-gray-300', 'focus-within:border-primary-500', 'focus-within:ring-primary-500')
  }
  if (props.disabled) {
    classes.push('bg-gray-50', 'cursor-not-allowed')
  }
  if (props.readonly) {
    classes.push('bg-gray-50')
  }
  return classes
})

const fieldResizeClass = computed(() => {
  const resizeClasses = {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize'
  }
  return resizeClasses[props.resize]
})

const gutterWidth = computed(() => {
  const digits = String(mirrorLineCount.value).length
  return Math.max(30, Math.ceil(digits * 12 * 0.62) + 14)
})

const editorStyle = computed(() => {
  if (!props.showLineNumbers) return undefined
  return { '--g-textarea-gutter-width': `${gutterWidth.value}px` }
})

const handleInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement
  if (props.disabled || props.readonly || isControlDisabled(target)) {
    target.value = normalizeMirrorText(props.modelValue ?? '')
    return
  }
  const value = target.value
  emit('update:modelValue', value)
  emit('input', value)
  nextTick(() => {
    const expected = normalizeMirrorText(props.modelValue ?? '')
    if (target.value !== expected) target.value = expected
  })
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const focus = () => {
  textareaRef.value?.focus()
}

defineExpose({ focus })
</script>

<style scoped>
.g-textarea-wrapper {
  @apply flex flex-col gap-1;
}

.g-textarea__label {
  @apply text-sm font-medium text-gray-700;
}

.g-textarea__container {
  @apply relative;
}

.g-textarea__counter {
  @apply mt-1 text-right text-xs text-gray-400 px-1 rounded;
}

.g-textarea__error-message {
  @apply text-xs text-danger-500;
}
.g-textarea-wrapper[data-density] { gap: var(--g-textarea-density-gap); }
.g-textarea-wrapper[data-density] textarea {
  box-sizing: border-box;
  min-height: var(--g-textarea-density-min-height);
  padding: var(--g-textarea-density-py) var(--g-textarea-density-px);
}
.g-textarea-wrapper[data-density] .g-textarea__counter {
  margin-top: var(--g-textarea-density-gap);
  padding-inline: var(--g-textarea-density-px);
}

.g-textarea__editor {
  @apply flex;
}

.g-textarea__main {
  @apply relative flex-1 min-w-0;
}

.g-textarea__field {
  @apply relative z-10 block w-full px-3 py-2 text-sm leading-5 outline-none;
  background: transparent;
  color: transparent;
  -webkit-text-fill-color: transparent;
  caret-color: rgb(var(--c-gray-700, 55 65 81));
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: break-word;
}

.g-textarea__field::placeholder {
  color: rgb(var(--c-gray-400, 156 163 175));
  -webkit-text-fill-color: rgb(var(--c-gray-400, 156 163 175));
}

.g-textarea__field::selection {
  background: rgb(var(--c-primary-500, 59 130 246) / 0.2);
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.g-textarea-wrapper[data-density] .g-textarea__mirror-content {
  padding: var(--g-textarea-density-py) var(--g-textarea-density-px);
}

.g-textarea-wrapper[data-density] .g-textarea__gutter-inner {
  padding-top: var(--g-textarea-density-py);
}
</style>
