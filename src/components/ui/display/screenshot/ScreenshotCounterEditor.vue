<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  value: number
}>()

const emit = defineEmits<{
  confirm: [value: number]
  cancel: []
}>()

const { t } = useI18n()
const draft = ref(String(props.value))
const inputRef = ref<HTMLInputElement | null>(null)

onMounted(() => {
  void nextTick(() => {
    inputRef.value?.focus()
    inputRef.value?.select()
  })
})

function confirm() {
  const n = Math.round(Number(draft.value))
  emit('confirm', Number.isFinite(n) && n > 0 ? n : props.value)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation()
    emit('cancel')
  } else if (e.key === 'Enter') {
    e.stopPropagation()
    confirm()
  }
}
</script>

<template>
  <div class="g-screenshot-annotator__text-editor g-screenshot-annotator__counter-editor" data-testid="shot-counter-editor" @pointerdown.stop @click.stop>
    <input
      ref="inputRef"
      v-model="draft"
      type="number"
      min="1"
      step="1"
      class="g-screenshot-annotator__counter-input"
      :aria-label="t('ui.screenshotAnnotator.options.counterValue')"
      data-testid="shot-counter-input"
      @keydown="onKeydown"
    />
    <div class="g-screenshot-annotator__text-editor-actions">
      <button
        type="button"
        class="g-screenshot-annotator__mini-btn g-screenshot-annotator__mini-btn--primary"
        data-testid="shot-counter-confirm"
        @click="confirm"
      >
        {{ t('ui.confirm.confirm') }}
      </button>
      <button
        type="button"
        class="g-screenshot-annotator__mini-btn"
        data-testid="shot-counter-cancel"
        @click="emit('cancel')"
      >
        {{ t('ui.confirm.cancel') }}
      </button>
    </div>
  </div>
</template>

<style scoped src="./screenshotEditor.styles.css"></style>
