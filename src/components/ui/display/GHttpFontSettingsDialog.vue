<template>
  <GModal
    :model-value="modelValue"
    :title="t('common.font.title')"
    :width="440"
    :z-index="2600"
    destroy-on-close
    compact
    compact-header
    data-testid="font-settings-dialog"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="g-http-font-dialog" data-testid="font-settings-body">
      <div class="g-http-font-dialog__field">
        <label class="g-http-font-dialog__label" for="g-http-font-family">{{ t('common.font.family') }}</label>
        <select
          id="g-http-font-family"
          v-model="draftFamily"
          class="g-http-font-dialog__select"
          data-testid="font-family-select"
        >
          <option value="">{{ t('common.font.systemDefault') }}</option>
          <option v-for="item in FONT_FAMILIES" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>

      <div class="g-http-font-dialog__field">
        <label class="g-http-font-dialog__label" for="g-http-font-size">
          {{ t('common.font.size', { value: draftSize }) }}
        </label>
        <div class="g-http-font-dialog__slider-row">
          <input
            id="g-http-font-size"
            v-model.number="draftSize"
            type="range"
            min="10"
            max="24"
            step="1"
            class="g-http-font-dialog__range"
            data-testid="font-size-range"
          />
          <input
            v-model.number="draftSize"
            type="number"
            min="8"
            max="48"
            step="1"
            class="g-http-font-dialog__number"
            data-testid="font-size-input"
          />
        </div>
      </div>

      <div class="g-http-font-dialog__field">
        <label class="g-http-font-dialog__label" for="g-http-font-line-height">
          {{ t('common.font.lineHeight', { value: draftLineHeight.toFixed(2) }) }}
        </label>
        <div class="g-http-font-dialog__slider-row">
          <input
            id="g-http-font-line-height"
            v-model.number="draftLineHeight"
            type="range"
            min="1.1"
            max="2.2"
            step="0.05"
            class="g-http-font-dialog__range"
            data-testid="font-line-height-range"
          />
          <input
            v-model.number="draftLineHeight"
            type="number"
            min="1"
            max="2.5"
            step="0.05"
            class="g-http-font-dialog__number"
            data-testid="font-line-height-input"
          />
        </div>
      </div>

      <div class="g-http-font-dialog__field">
        <div class="g-http-font-dialog__label">{{ t('common.font.preview') }}</div>
        <div class="g-http-font-dialog__preview" :style="previewStyle" data-testid="font-preview">
          <div>POST /api/users HTTP/1.1</div>
          <div>Content-Type: application/json</div>
          <div>{ "name": "叮咚", "ok": true }</div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="g-http-font-dialog__footer">
        <button
          type="button"
          class="g-http-font-dialog__btn"
          data-testid="font-settings-reset"
          @click="resetDraft"
        >
          {{ t('common.font.reset') }}
        </button>
        <div class="g-http-font-dialog__footer-actions">
          <button
            type="button"
            class="g-http-font-dialog__btn"
            data-testid="font-settings-cancel"
            @click="emit('update:modelValue', false)"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            type="button"
            class="g-http-font-dialog__btn g-http-font-dialog__btn--primary"
            data-testid="font-settings-save"
            @click="onSave"
          >
            {{ t('common.font.save') }}
          </button>
        </div>
      </div>
    </template>
  </GModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GModal from '../feedback/GModal.vue'
import type { HttpFontSettings } from './httpUtils/httpTypes'

const props = withDefaults(defineProps<{
  modelValue: boolean
  family?: string
  size?: number
  lineHeight?: number
  defaultSize?: number
}>(), {
  family: '',
  size: 13,
  lineHeight: 1.5,
  defaultSize: 13
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  save: [value: Required<HttpFontSettings>]
}>()

const { t } = useI18n()

const FONT_FAMILIES = ['Fira Code', 'JetBrains Mono', 'Consolas', 'Courier New', 'monospace']
const DEFAULT_LINE_HEIGHT = 1.5

const draftFamily = ref(props.family || '')
const draftSize = ref(props.size || props.defaultSize)
const draftLineHeight = ref(props.lineHeight || DEFAULT_LINE_HEIGHT)

function resetDraft(): void {
  draftFamily.value = props.family || ''
  draftSize.value = props.size || props.defaultSize
  draftLineHeight.value = props.lineHeight || DEFAULT_LINE_HEIGHT
}

watch(() => props.modelValue, open => {
  if (open) resetDraft()
}, { immediate: true })

const previewStyle = computed(() => ({
  fontFamily: draftFamily.value || undefined,
  fontSize: `${clamp(draftSize.value, 8, 48)}px`,
  lineHeight: String(clamp(Number(draftLineHeight.value), 1, 2.5))
}))

function clamp(v: number, min: number, max: number): number {
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min
}

function onSave(): void {
  emit('save', {
    family: draftFamily.value,
    size: clamp(Number(draftSize.value), 8, 48),
    lineHeight: clamp(Number(draftLineHeight.value), 1, 2.5)
  })
  emit('update:modelValue', false)
}
</script>

<style scoped>
.g-http-font-dialog {
  @apply flex flex-col gap-3;
}

.g-http-font-dialog__field {
  @apply flex flex-col gap-1.5;
}

.g-http-font-dialog__label {
  @apply text-xs text-gray-600 font-medium;
}

.g-http-font-dialog__select {
  @apply w-full h-8 px-2 text-xs rounded border border-gray-300 bg-white text-gray-700 outline-none;
}

.g-http-font-dialog__slider-row {
  @apply flex items-center gap-3 w-full;
}

.g-http-font-dialog__range {
  @apply flex-1 min-w-0 accent-blue-500;
}

.g-http-font-dialog__number {
  @apply w-16 h-7 px-2 text-xs text-center rounded border border-gray-300 bg-white text-gray-700 outline-none;
}

.g-http-font-dialog__preview {
  @apply border border-gray-200 rounded bg-gray-50 text-gray-800 px-3 py-2 overflow-auto;
  min-height: 72px;
}

.g-http-font-dialog__footer {
  @apply flex items-center justify-between w-full;
}

.g-http-font-dialog__footer-actions {
  @apply flex items-center gap-2;
}

.g-http-font-dialog__btn {
  @apply inline-flex items-center justify-center px-3 py-1 text-xs rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-50;
}

.g-http-font-dialog__btn--primary {
  @apply bg-blue-600 border-blue-600 text-white hover:bg-blue-700;
}
</style>
