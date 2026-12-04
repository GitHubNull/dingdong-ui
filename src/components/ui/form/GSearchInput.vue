<template>
  <div class="g-search-input-wrapper" :style="densityStyle" :data-density="density">
    <label v-if="label" :for="inputId" class="g-search-input__label">
      {{ label }}
    </label>
    <div class="g-search-input__container">
      <div class="relative">
        <!-- 搜索图标 -->
        <RiSearchLine :size="size === 'sm' ? '14' : '16'" class="g-search-input__search-icon" />
        
        <!-- 输入框 -->
        <input
          :id="inputId"
          ref="inputRef"
          :class="inputClasses"
          type="text"
          :value="modelValue"
          :placeholder="placeholder || t('ui.search.placeholder')"
          :disabled="disabled"
          :readonly="readonly"
          @input="handleInput"
          @focus="handleFocus"
          @blur="handleBlur"
          @keyup.enter="handleEnter"
          @keyup.esc="clearValue"
        />
        
        <!-- 清除按钮 -->
        <button
          v-if="clearable && modelValue"
          class="g-search-input__action"
          :class="showSettings ? 'right-9' : 'right-2'"
          :title="t('ui.search.clear')"
          :aria-label="t('ui.search.clear')"
          @click="clearValue"
          :disabled="disabled || readonly"
          type="button"
        >
          <RiCloseLine size="14" />
        </button>
        
        <!-- 设置按钮 -->
        <button
          v-if="showSettings"
          class="g-search-input__action right-2"
          :class="{ 'bg-primary-100 text-primary-600': settingsVisible }"
          :title="t('ui.search.options')"
          :aria-label="t('ui.search.options')"
          :aria-expanded="settingsVisible"
          @click="toggleSettings"
          :disabled="disabled || readonly"
          type="button"
        >
          <RiSettingsLine size="14" />
        </button>
      </div>
      
      <!-- 搜索设置面板 -->
      <div v-if="showSettings && settingsVisible" class="g-search-input__settings">
        <div class="space-y-2">
          <GCheckbox :model-value="searchOptions.regex" @update:model-value="updateOption('regex', $event)" size="small">
            {{ t('ui.search.regex') }}
          </GCheckbox>
          <GCheckbox :model-value="searchOptions.caseSensitive" @update:model-value="updateOption('caseSensitive', $event)" size="small">
            {{ t('ui.search.caseSensitive') }}
          </GCheckbox>
          <GCheckbox :model-value="searchOptions.wholeWord" @update:model-value="updateOption('wholeWord', $event)" size="small">
            {{ t('ui.search.wholeWord') }}
          </GCheckbox>
        </div>
      </div>
    </div>
    
    <span v-if="error" class="g-search-input__error-message">
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { RiCloseLine, RiSearchLine, RiSettingsLine } from '@remixicon/vue'
import GCheckbox from '../basic/GCheckbox.vue'
import { useDensity } from '../../../composables/useDensity'
import type { ControlDensity } from '../types/density'

interface SearchOptions {
  regex: boolean
  caseSensitive: boolean
  wholeWord: boolean
}

interface Props {
  density?: ControlDensity
  searchOptions?: SearchOptions
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  error?: string
  clearable?: boolean
  showSettings?: boolean
  debounce?: number
  size?: 'sm' | 'md'
}

const { t } = useI18n()

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  readonly: false,
  clearable: true,
  showSettings: true,
  debounce: 300,
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:searchOptions': [options: SearchOptions]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  enter: [event: KeyboardEvent]
  search: [value: string, options: SearchOptions]
  clear: []
}>()

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-search-input')
const inputRef = ref<HTMLInputElement>()
const inputId = computed(() => `g-search-input-${Math.random().toString(36).substr(2, 9)}`)
const settingsVisible = ref(false)

const internalOptions = ref<SearchOptions>({ regex: false, caseSensitive: false, wholeWord: false })
const searchOptions = computed(() => props.searchOptions ?? internalOptions.value)
let lastOptionSearch = ''
const optionSignature = (options: SearchOptions) => [options.regex, options.caseSensitive, options.wholeWord].join(',')
const updateOption = (key: keyof SearchOptions, value: boolean) => {
  if (props.disabled || props.readonly || inputRef.value?.closest('fieldset[disabled]')) return
  const next = { ...searchOptions.value, [key]: value }
  cancelSearch()
  if (props.searchOptions === undefined) internalOptions.value = next
  emit('update:searchOptions', next)
  if (props.modelValue) {
    lastOptionSearch = optionSignature(next)
    emit('search', props.modelValue, { ...next })
  }
}
watch(() => props.searchOptions && optionSignature(props.searchOptions), () => {
  cancelSearch()
  const signature = optionSignature(searchOptions.value)
  if (props.modelValue && signature !== lastOptionSearch) emit('search', props.modelValue, { ...searchOptions.value })
  lastOptionSearch = signature
})

const inputClasses = computed(() => {
  const baseClasses = [
    'w-full',
    props.size === 'sm' ? 'pl-8 py-1.5 text-xs' : 'pl-9 py-2 text-sm',
    'border', 'border-gray-300', 'rounded-lg',
    'placeholder-gray-400', 'transition-all', 'duration-200', 'outline-none',
    'focus:border-primary-500', 'focus:ring-2', 'focus:ring-primary-500', 'focus:ring-opacity-20'
  ]

  // 按设置/清除按钮实际占位调整右边距
  const hasClear = props.clearable && Boolean(props.modelValue)
  if (props.showSettings && hasClear) {
    baseClasses.push('pr-16')
  } else if (props.showSettings) {
    baseClasses.push('pr-10')
  } else if (hasClear) {
    baseClasses.push('pr-9')
  } else {
    baseClasses.push('pr-3')
  }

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

let debounceTimer: ReturnType<typeof setTimeout> | undefined
const cancelSearch = () => { clearTimeout(debounceTimer); debounceTimer = undefined }
onBeforeUnmount(cancelSearch)

const handleInput = (event: Event) => {
  if (props.disabled || props.readonly || inputRef.value?.closest('fieldset[disabled]')) return
  const target = event.target as HTMLInputElement
  const value = target.value
  emit('update:modelValue', value)
  
  // 防抖搜索
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  debounceTimer = setTimeout(() => {
    emit('search', value, { ...searchOptions.value })
  }, props.debounce)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleEnter = (event: KeyboardEvent) => {
  emit('enter', event)
  // 立即触发搜索（跳过防抖）
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  emit('search', props.modelValue || '', { ...searchOptions.value })
}

const clearValue = () => {
  if (props.disabled || props.readonly || inputRef.value?.closest('fieldset[disabled]')) return
  cancelSearch()
  emit('update:modelValue', '')
  emit('clear')
  emit('search', '', { ...searchOptions.value })
  inputRef.value?.focus()
}

const toggleSettings = () => {
  if (props.disabled || props.readonly || inputRef.value?.closest('fieldset[disabled]')) return
  settingsVisible.value = !settingsVisible.value
}

const focus = () => {
  inputRef.value?.focus()
}

defineExpose({ focus })
</script>

<style scoped>
.g-search-input-wrapper {
  @apply flex flex-col gap-1;
}

.g-search-input__label {
  @apply text-sm font-medium text-gray-700;
}

.g-search-input__container {
  @apply space-y-2;
}

.g-search-input__search-icon {
  @apply absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none;
}

.g-search-input__action {
  @apply absolute top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded text-gray-500 transition-colors hover:text-gray-700;
}

.g-search-input__settings {
  @apply p-2 bg-gray-50 border border-gray-200 rounded-lg;
}

.g-search-input__error-message {
  @apply text-xs text-danger-500;
}

.g-search-input-wrapper[data-density] {
  gap: var(--g-search-input-density-gap);
}

.g-search-input-wrapper[data-density] .g-search-input__container {
  display: flex;
  flex-direction: column;
  gap: var(--g-search-input-density-gap);
}

.g-search-input-wrapper[data-density] .g-search-input__container > * + * {
  margin-top: 0;
}

.g-search-input-wrapper[data-density] input {
  padding-top: var(--g-search-input-density-py);
  padding-bottom: var(--g-search-input-density-py);
  min-height: var(--g-search-input-density-min-height);
  box-sizing: border-box;
}

.g-search-input-wrapper[data-density] .g-search-input__settings {
  padding: var(--g-search-input-density-py) var(--g-search-input-density-px);
}
</style>