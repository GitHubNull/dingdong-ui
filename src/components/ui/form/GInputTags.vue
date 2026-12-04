<template>
  <div
    ref="containerEl"
    class="g-inputtags"
    :class="rootClasses"
    :style="densityStyle"
    :data-density="density"
    @click="focusInput"
  >
    <ul class="g-inputtags__chips">
      <li
        v-for="(tag, index) in tags"
        :key="`${tag}-${index}`"
        :ref="el => setChipRef(el, index)"
        class="g-inputtags__chip"
        tabindex="-1"
        @keydown="onChipKeydown(index, $event)"
      >
        <slot name="chip" :value="tag" :index="index" :remove-callback="() => removeAt(index)">
          <span class="g-inputtags__chip-label">{{ tag }}</span>
          <button
            type="button"
            class="g-inputtags__chip-remove"
            :aria-label="t('ui.inputTags.removeTag', { tag })"
            :disabled="disabled"
            @click.stop="removeAt(index)"
          >
            <RiCloseLine size="14" />
          </button>
        </slot>
      </li>
      <li class="g-inputtags__input-item">
        <input
          :id="inputId"
          ref="inputEl"
          type="text"
          class="g-inputtags__input"
          :class="inputClass as any"
          :style="inputStyle as any"
          :value="inputValue"
          :placeholder="tags.length === 0 ? placeholder : undefined"
          :disabled="disabled"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          autocomplete="off"
          v-bind="inputProps"
          @input="onInput"
          @keydown="onKeydown"
          @blur="onBlur"
          @focus="onFocus"
          @paste="onPaste"
        />
      </li>
    </ul>
    <input v-if="name" type="hidden" :disabled="disabled" :name="name" :value="tags.join(',')" />
    <TagsOverlay
      v-if="typeahead && overlayOpen"
      :groups="suggestionGroups"
      :query="debouncedQuery"
      :focused-index="focusedIndex"
      :anchor-el="containerEl"
      :append-to="appendTo"
      :scroll-height="scrollHeight"
      :overlay-style="overlayStyle"
      :overlay-class="overlayClass"
      :empty-text="emptyOverlayText"
      :search-message="searchMessage"
      :focus-on-hover="focusOnHover"
      :show-empty-message="showEmptyMessage"
      :data-key="dataKey"
      @select="addSuggestion"
      @option-focus="focusedIndex = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RiCloseLine } from '@remixicon/vue'
import TagsOverlay from './TagsOverlay.vue'
import {
  addTags,
  filterSuggestions,
  removeTagAt,
  splitByDelimiter,
  type SuggestionItem
} from './inputTagsUtils'
import type { InputTagsProps } from '../types'
import { useDensity } from '../../../composables/useDensity'

const { t } = useI18n()

const props = withDefaults(defineProps<InputTagsProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  name: undefined,
  typeahead: false,
  suggestions: undefined,
  optionLabel: undefined,
  optionDisabled: undefined,
  optionGroupLabel: undefined,
  optionGroupChildren: undefined,
  scrollHeight: '14rem',
  placeholder: undefined,
  size: undefined,
  invalid: false,
  disabled: false,
  variant: 'outlined',
  dataKey: undefined,
  max: undefined,
  delimiter: undefined,
  allowDuplicate: false,
  addOnBlur: false,
  addOnPaste: false,
  addOnTab: false,
  minLength: 1,
  delay: 300,
  appendTo: 'body',
  inputId: undefined,
  inputStyle: undefined,
  inputClass: undefined,
  inputProps: undefined,
  overlayStyle: undefined,
  overlayClass: undefined,
  autoOptionFocus: false,
  focusOnHover: false,
  searchMessage: undefined,
  emptySearchMessage: undefined,
  emptyMessage: undefined,
  showEmptyMessage: true,
  fluid: false,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  formControl: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  add: [event: { value: string }]
  remove: [event: { value: string; index: number }]
  complete: [event: { query: string; originalEvent?: Event }]
}>()

// ---------- 标签镜像 ----------
const tags = ref<string[]>([...(props.modelValue ?? props.defaultValue ?? [])])
watch(
  () => props.modelValue,
  value => {
    if (value !== undefined) tags.value = [...value]
  },
  { deep: true }
)

function commitTags(next: string[]): void {
  if (props.modelValue === undefined) tags.value = next
  emit('update:modelValue', [...next])
}

function addValues(values: string[]): number {
  if (props.disabled || inputEl.value?.closest('fieldset[disabled]')) return 0
  const result = addTags(tags.value, values, {
    max: props.max,
    allowDuplicate: props.allowDuplicate,
    minLength: props.minLength
  })
  if (result.added.length === 0) return 0
  commitTags(result.tags)
  result.added.forEach(value => emit('add', { value }))
  return result.added.length
}

function removeAt(index: number): void {
  if (props.disabled) return
  const { tags: next, removed } = removeTagAt(tags.value, index)
  if (removed === undefined) return
  commitTags(next)
  emit('remove', { value: removed, index })
}

// ---------- 输入 ----------
const containerEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const inputValue = ref('')

const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-inputtags')
const rootClasses = computed(() => [
  {
    'g-inputtags--invalid': props.invalid,
    'g-inputtags--disabled': props.disabled,
    'g-inputtags--filled': props.variant === 'filled',
    'g-inputtags--fluid': props.fluid,
    [`g-inputtags--${props.size}`]: !!props.size
  }
])

function focusInput(): void {
  if (!props.disabled) inputEl.value?.focus()
}

function commitInput(): boolean {
  const raw = inputValue.value.trim()
  if (!raw) return false
  const added = addValues(splitByDelimiter(raw, props.delimiter))
  if (added > 0) inputValue.value = ''
  return added > 0
}

// ---------- typeahead ----------
const overlayOpen = ref(false)
const focusedIndex = ref(-1)
const debouncedQuery = ref('')
let debounceTimer: ReturnType<typeof setTimeout> | null = null

const suggestionGroups = computed(() =>
  filterSuggestions(props.suggestions, debouncedQuery.value, {
    optionLabel: props.optionLabel,
    optionDisabled: props.optionDisabled,
    optionGroupLabel: props.optionGroupLabel,
    optionGroupChildren: props.optionGroupChildren
  })
)

const flatOptions = computed(() => suggestionGroups.value.flatMap(group => group.options))

const emptyOverlayText = computed(() => {
  if (debouncedQuery.value) return props.emptySearchMessage ?? props.emptyMessage ?? t('ui.inputTags.suggestionsEmpty')
  return props.emptyMessage ?? t('ui.inputTags.suggestionsEmpty')
})

function scheduleComplete(event?: Event): void {
  if (!props.typeahead) return
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    debouncedQuery.value = inputValue.value
    emit('complete', { query: inputValue.value, originalEvent: event })
    if (props.autoOptionFocus) focusedIndex.value = flatOptions.value.findIndex(option => !option.disabled)
  }, props.delay ?? 300)
}

function openOverlay(): void {
  if (!props.typeahead || props.disabled) return
  overlayOpen.value = true
}

function closeOverlay(): void {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = null
  overlayOpen.value = false
  focusedIndex.value = -1
}

watch(() => [props.disabled, props.typeahead], () => {
  if (props.disabled || !props.typeahead) closeOverlay()
})

function addSuggestion(item: SuggestionItem): void {
  if (props.disabled || item.disabled || inputEl.value?.closest('fieldset[disabled]')) return
  addValues([item.value])
  inputValue.value = ''
  debouncedQuery.value = ''
  closeOverlay()
  focusInput()
}

// ---------- 键盘 ----------
const chipRefs = ref<(HTMLElement | null)[]>([])

function setChipRef(el: any, index: number): void {
  chipRefs.value[index] = (el as HTMLElement) ?? null
}

function focusChip(index: number): void {
  const clamped = Math.max(0, Math.min(index, tags.value.length - 1))
  chipRefs.value[clamped]?.focus()
}

function moveOption(step: 1 | -1): void {
  const options = flatOptions.value
  let index = focusedIndex.value < 0 ? (step === 1 ? 0 : options.length - 1) : focusedIndex.value + step
  while (index >= 0 && index < options.length) {
    if (!options[index].disabled) { focusedIndex.value = index; return }
    index += step
  }
}
function onKeydown(event: KeyboardEvent): void {
  if (props.disabled || event.isComposing || inputEl.value?.closest('fieldset[disabled]')) return
  if (event.key === 'Enter') {
    event.preventDefault()
    if (overlayOpen.value && focusedIndex.value >= 0) {
      const option = flatOptions.value[focusedIndex.value]
      if (option && !option.disabled) {
        addSuggestion(option)
        return
      }
    }
    commitInput()
    return
  }
  if (event.key === 'Tab') {
    if (props.addOnTab) commitInput()
    closeOverlay()
    return
  }
  if (event.key === 'Backspace' && inputValue.value === '') {
    event.preventDefault()
    if (tags.value.length > 0) removeAt(tags.value.length - 1)
    return
  }
  if (event.key === 'ArrowLeft' && inputValue.value === '' && tags.value.length > 0) {
    event.preventDefault()
    focusChip(tags.value.length - 1)
    return
  }
  if (event.key === 'ArrowDown' && props.typeahead) {
    event.preventDefault()
    openOverlay()
    moveOption(1)
    return
  }
  if (event.key === 'ArrowUp' && props.typeahead) {
    event.preventDefault()
    moveOption(-1)
    return
  }
  if (event.key === 'Escape') {
    closeOverlay()
  }
}

function onChipKeydown(index: number, event: KeyboardEvent): void {
  if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault()
    removeAt(index)
    if (tags.value.length > 0) focusChip(Math.min(index, tags.value.length - 1))
    else focusInput()
    return
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    if (index > 0) focusChip(index - 1)
    return
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    if (index < tags.value.length - 1) focusChip(index + 1)
    else focusInput()
  }
}

// ---------- 输入事件 ----------
function onInput(event: Event): void {
  inputValue.value = (event.target as HTMLInputElement).value
  openOverlay()
  scheduleComplete(event)
}

function onFocus(): void {
  openOverlay()
  if (props.typeahead) scheduleComplete()
}

function onBlur(event: FocusEvent): void {
  if (props.addOnBlur) commitInput()
  // 点击 overlay 选项走 mousedown.prevent，不会触发 blur；其余情况延迟关闭
  const related = event.relatedTarget as HTMLElement | null
  if (!related || !containerEl.value?.contains(related)) closeOverlay()
}

function onPaste(event: ClipboardEvent): void {
  if (!props.addOnPaste) return
  event.preventDefault()
  const text = event.clipboardData?.getData('text') ?? ''
  if (!text) return
  addValues(splitByDelimiter(text, props.delimiter))
  inputValue.value = ''
}

onUnmounted(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<style scoped src="./GInputTags.styles.css"></style>
