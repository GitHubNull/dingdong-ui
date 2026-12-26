<template>
  <div
    class="g-number-pad"
    :style="densityStyle"
    :data-density="density"
    role="group"
    :aria-label="t('ui.numberPad.keypad')"
    tabindex="0"
    @keydown="onKeydown"
  >
    <div
      class="g-number-pad__display"
      :class="{ 'g-number-pad__display--empty': !digits }"
      aria-live="polite"
    >{{ displayText }}</div>
    <div class="g-number-pad__keys">
      <button
        v-for="key in keyLayout"
        :key="key.id"
        type="button"
        class="g-number-pad__key"
        :class="[`g-number-pad__key--${key.kind}`, { 'g-number-pad__key--full': key.full }]"
        :disabled="disabled"
        :aria-label="keyAriaLabel(key)"
        :data-digit="key.kind === 'digit' ? key.value : undefined"
        @click="key.kind === 'digit' ? pressDigit(key.value) : key.kind === 'dot' ? pressDot() : key.kind === 'backspace' ? backspace() : clearAll()"
      >{{ keyText(key) }}<DdArrowLeft v-if="key.kind === 'backspace'" :size="20" /></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ControlDensity } from '../types/density'
import { useDensity } from '../../../composables/useDensity'
import { DdArrowLeft } from '../icon/ddCompatIcons'
import { convertDigits, normalizePadText, type NumberPadNumerals } from './numberPadNumerals'

interface Props {
  density?: ControlDensity
  modelValue?: string
  numerals?: NumberPadNumerals
  maxlength?: number
  disabled?: boolean
  decimal?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  numerals: 'arabic',
  disabled: false,
  decimal: false
})

defineOptions({ name: 'GNumberPad' })

const emit = defineEmits<{
  'update:modelValue': [value: string]
  input: [value: string]
}>()

const { t } = useI18n()
const { density, densityStyle } = useDensity(() => props.density, 'control', 'g-number-pad')

const digits = computed(() => normalizePadText(props.modelValue))
const effectiveDecimal = computed(() => props.decimal && props.numerals === 'arabic')
const displayText = computed(() => convertDigits(digits.value, props.numerals))

interface PadKey {
  id: string
  kind: 'digit' | 'dot' | 'backspace' | 'clear'
  value: number
  full?: boolean
}

const keyLayout = computed<PadKey[]>(() => {
  const layout: PadKey[] = []
  for (const digit of [7, 8, 9, 4, 5, 6, 1, 2, 3]) {
    layout.push({ id: `d${digit}`, kind: 'digit', value: digit })
  }
  if (effectiveDecimal.value) {
    layout.push({ id: 'd0', kind: 'digit', value: 0 })
    layout.push({ id: 'dot', kind: 'dot', value: 0 })
    layout.push({ id: 'backspace', kind: 'backspace', value: 0 })
    layout.push({ id: 'clear', kind: 'clear', value: 0, full: true })
  } else {
    layout.push({ id: 'clear', kind: 'clear', value: 0 })
    layout.push({ id: 'd0', kind: 'digit', value: 0 })
    layout.push({ id: 'backspace', kind: 'backspace', value: 0 })
  }
  return layout
})

function keyText(key: PadKey): string {
  if (key.kind === 'digit') return convertDigits(String(key.value), props.numerals)
  if (key.kind === 'dot') return '.'
  if (key.kind === 'clear') return 'C'
  return ''
}

function keyAriaLabel(key: PadKey): string {
  if (key.kind === 'digit') {
    return key.value === 0 && props.numerals === 'roman'
      ? `${t('ui.numberPad.digit')} N`
      : `${t('ui.numberPad.digit')} ${convertDigits(String(key.value), props.numerals)}`
  }
  if (key.kind === 'dot') return t('ui.numberPad.decimalPoint')
  return key.kind === 'backspace' ? t('ui.numberPad.backspace') : t('ui.numberPad.clear')
}

function commit(value: string): void {
  emit('update:modelValue', value)
  emit('input', value)
}

function pressDigit(digit: number): void {
  if (props.disabled) return
  if (props.maxlength !== undefined && digits.value.length >= props.maxlength) return
  commit(digits.value + String(digit))
}

function pressDot(): void {
  if (props.disabled || !effectiveDecimal.value) return
  if (digits.value.includes('.')) return
  if (props.maxlength !== undefined && digits.value.length >= props.maxlength) return
  commit((digits.value === '' ? '0' : digits.value) + '.')
}

function backspace(): void {
  if (props.disabled || !digits.value) return
  commit(digits.value.slice(0, -1))
}

function clearAll(): void {
  if (props.disabled || !digits.value) return
  commit('')
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if (event.key >= '0' && event.key <= '9') {
    event.preventDefault()
    pressDigit(Number(event.key))
  } else if (event.key === '.' && effectiveDecimal.value) {
    event.preventDefault()
    pressDot()
  } else if (event.key === 'Backspace') {
    event.preventDefault()
    backspace()
  } else if (event.key === 'Delete' || event.key === 'Escape') {
    event.preventDefault()
    clearAll()
  }
}

defineExpose({ pressDigit, backspace, clearAll })
</script>

<style scoped>
.g-number-pad {
  @apply inline-flex flex-col gap-2 outline-none;
  width: 15rem;
}

.g-number-pad:focus-visible {
  box-shadow: 0 0 0 2px rgb(var(--c-primary-500, 59 130 246) / 0.4);
  border-radius: 0.75rem;
}

.g-number-pad__display {
  @apply w-full px-3 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-right;
  font-size: 1.375rem;
  line-height: 1.75rem;
  min-height: 3.25rem;
  letter-spacing: 0.08em;
  color: rgb(var(--c-gray-800, 31 41 55));
  font-variant-numeric: tabular-nums;
  overflow-wrap: break-word;
}

.g-number-pad__display--empty::before {
  content: '0';
  color: rgb(var(--c-gray-300, 209 213 219));
}

.g-number-pad__keys {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.625rem;
}

.g-number-pad__key {
  @apply flex items-center justify-center h-14 rounded-xl border border-gray-300 bg-white text-xl font-medium outline-none select-none;
  color: rgb(var(--c-gray-700, 55 65 81));
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  cursor: pointer;
}

.g-number-pad__key:hover:not(:disabled) {
  @apply border-primary-500 text-primary-600;
}

.g-number-pad__key:active:not(:disabled) {
  background: rgb(var(--c-primary-500, 59 130 246) / 0.1);
}

.g-number-pad__key:focus-visible {
  box-shadow: 0 0 0 2px rgb(var(--c-primary-500, 59 130 246) / 0.4);
}

.g-number-pad__key--backspace {
  color: rgb(var(--c-gray-500, 107 114 128));
}

.g-number-pad__key--clear {
  background: rgb(var(--c-danger-500, 239 68 68));
  border-color: rgb(var(--c-danger-500, 239 68 68));
  color: #fff;
}

.g-number-pad__key--full {
  grid-column: 1 / -1;
}

.g-number-pad__key--clear:hover:not(:disabled) {
  background: rgb(var(--c-danger-600, 220 38 38));
  border-color: rgb(var(--c-danger-600, 220 38 38));
  color: #fff;
}

.g-number-pad__key--clear:active:not(:disabled) {
  background: rgb(var(--c-danger-600, 220 38 38) / 0.9);
}

.g-number-pad__key--clear:focus-visible {
  box-shadow: 0 0 0 2px rgb(var(--c-danger-500, 239 68 68) / 0.4);
}

.g-number-pad__key:disabled {
  @apply bg-gray-50 text-gray-300 cursor-not-allowed;
}

.g-number-pad[data-density] {
  gap: var(--g-number-pad-density-gap);
}

.g-number-pad[data-density] .g-number-pad__key {
  height: auto;
  min-height: var(--g-number-pad-density-min-height);
  padding-inline: var(--g-number-pad-density-px);
}

.g-number-pad[data-density] .g-number-pad__display {
  padding-inline: var(--g-number-pad-density-px);
}
</style>
