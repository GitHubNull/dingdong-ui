<template>
  <div class="g-code-editor" :class="[{ 'g-code-editor--dark': theme === 'dark' }, { 'g-code-editor--fill': fill }]" :style="densityStyle" :data-density="density">
    <textarea
      ref="textareaRef"
      :class="editorClasses"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @keydown="handleKeydown"
      @scroll="handleScroll"
      @keyup="updateActiveLine"
      @click="updateActiveLine"
      @select="updateActiveLine"
    ></textarea>
    
    <!-- Line numbers -->
    <div v-if="showLineNumbers" class="g-code-editor__line-numbers" ref="lineNumbersRef">
      <div
        v-for="line in lineCount"
        :key="line"
        class="g-code-editor__line-number"
      >
        {{ line }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted } from 'vue'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

interface Props {
  density?: ControlDensity
  modelValue: string
  language?: string
  theme?: 'light' | 'dark'
  showLineNumbers?: boolean
  lineHeight?: number
  fontSize?: number
  tabSize?: number
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  autoResize?: boolean
  /** 撑满父容器剩余高度（内部 textarea 随容器伸展滚动） */
  fill?: boolean
  minHeight?: string
  maxHeight?: string
}

const props = withDefaults(defineProps<Props>(), {
  language: 'text',
  theme: 'light',
  showLineNumbers: true,
  lineHeight: 20,
  fontSize: 14,
  tabSize: 2,
  disabled: false,
  readonly: false,
  autoResize: true,
  fill: false,
  minHeight: '120px'
})

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-code-editor')
const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  'line-change': [line: number]
}>()

const textareaRef = ref<HTMLTextAreaElement>()
const lineNumbersRef = ref<HTMLElement>()

const lineCount = computed(() => {
  return Math.max(1, props.modelValue.split('\n').length)
})

const editorClasses = computed(() => {
  const baseClasses = [
    'g-code-editor__textarea',
    'w-full resize-none border border-gray-300 rounded-lg outline-none font-mono text-sm leading-5 transition-all duration-200'
  ]

  if (props.showLineNumbers) {
    baseClasses.push('pl-12')
  } else {
    baseClasses.push('px-4')
  }

  baseClasses.push('py-3')

  if (props.disabled) {
    baseClasses.push('bg-gray-50 text-gray-400 cursor-not-allowed')
  } else {
    baseClasses.push('bg-white hover:border-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-opacity-20')
  }

  if (props.theme === 'dark') {
    baseClasses.push('bg-gray-900 text-gray-100 border-gray-600')
  }

  return baseClasses.join(' ')
})

let activeLine = 1
const updateActiveLine = () => {
  const input = textareaRef.value
  if (!input) return
  const caret = input.selectionDirection === 'backward' ? input.selectionStart : input.selectionEnd
  const line = input.value.slice(0, caret).split('\n').length
  if (line !== activeLine) { activeLine = line; emit('line-change', line) }
}
const handleInput = (event: Event) => {
  if (props.disabled || props.readonly || textareaRef.value?.closest('fieldset[disabled]')) return
  updateActiveLine()
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
  
  if (props.autoResize) {
    nextTick(() => {
      autoResizeTextarea()
    })
  }
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (props.disabled || props.readonly || textareaRef.value?.closest('fieldset[disabled]')) return
  // Tab handling
  if (event.key === 'Tab') {
    event.preventDefault()
    const target = event.target as HTMLTextAreaElement
    const start = target.selectionStart
    const end = target.selectionEnd
    const spaces = ' '.repeat(props.tabSize)
    
    const newValue = props.modelValue.substring(0, start) + spaces + props.modelValue.substring(end)
    emit('update:modelValue', newValue)
    
    nextTick(() => {
      target.selectionStart = target.selectionEnd = start + spaces.length
      updateActiveLine()
    })
  }
}

const handleScroll = () => {
  if (lineNumbersRef.value && textareaRef.value) {
    lineNumbersRef.value.scrollTop = textareaRef.value.scrollTop
  }
}

const autoResizeTextarea = () => {
  if (!textareaRef.value) return
  if (!props.autoResize) { textareaRef.value.style.height = ''; return }
  textareaRef.value.style.height = 'auto'
  const scrollHeight = textareaRef.value.scrollHeight
  
  let newHeight = scrollHeight
  
  if (props.minHeight) {
    const minHeight = parseInt(props.minHeight)
    newHeight = Math.max(newHeight, minHeight)
  }
  
  if (props.maxHeight) {
    const maxHeight = parseInt(props.maxHeight)
    newHeight = Math.min(newHeight, maxHeight)
  }
  
  textareaRef.value.style.height = `${newHeight}px`
}

// Watch for content changes
onMounted(autoResizeTextarea)
watch(() => [props.modelValue, props.autoResize, props.minHeight, props.maxHeight, props.lineHeight, props.fontSize], () => {
  void nextTick(() => { autoResizeTextarea(); updateActiveLine() })
})

// Focus method
const focus = () => {
  textareaRef.value?.focus()
}

defineExpose({ focus })
</script>

<style scoped>
.g-code-editor {
  @apply relative bg-white border border-gray-300 rounded-lg overflow-hidden;
}

.g-code-editor--fill {
  @apply flex h-full min-h-0 flex-col;
}

.g-code-editor--fill .g-code-editor__textarea {
  @apply h-full min-h-0 flex-1;
  min-height: 0;
  max-height: none;
}

.g-code-editor__textarea {
  @apply block w-full min-h-[120px] font-mono text-sm leading-5 whitespace-pre;
  min-height: v-bind('props.minHeight');
  max-height: v-bind('props.maxHeight || "none"');
  tab-size: v-bind('props.tabSize');
  line-height: v-bind('props.lineHeight + "px"');
  font-size: v-bind('props.fontSize + "px"');
}

.g-code-editor__line-numbers {
  @apply absolute left-0 top-0 bottom-0 w-10 bg-gray-50 border-r border-gray-200 overflow-hidden select-none text-right pr-2 pt-3;
  line-height: v-bind('props.lineHeight + "px"');
  font-size: v-bind('props.fontSize + "px"');
}

.g-code-editor__line-number {
  @apply text-gray-400 font-mono text-sm;
}

.g-code-editor[data-density] .g-code-editor__textarea {
  padding-top: var(--g-code-editor-density-py);
  padding-bottom: var(--g-code-editor-density-py);
}

.g-code-editor[data-density] .g-code-editor__line-numbers {
  padding-top: var(--g-code-editor-density-py);
}

/* Dark theme */
.g-code-editor--dark {
  @apply bg-gray-900 border-gray-600;
}

.g-code-editor--dark .g-code-editor__line-numbers {
  @apply bg-gray-800 border-gray-600;
}

.g-code-editor--dark .g-code-editor__line-number {
  @apply text-gray-500;
}
</style>