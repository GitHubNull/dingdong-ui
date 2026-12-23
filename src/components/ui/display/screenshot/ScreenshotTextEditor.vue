<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  modelValue: string
  fontSize?: number
  color?: string
}>()

const emit = defineEmits<{
  confirm: [value: string]
  cancel: []
}>()

const { t } = useI18n()
const draft = ref(props.modelValue)
const textareaRef = ref<HTMLTextAreaElement | null>(null)

onMounted(() => {
  void nextTick(() => textareaRef.value?.focus())
})

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation()
    emit('cancel')
  } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.stopPropagation()
    emit('confirm', draft.value)
  }
}
</script>

<template>
  <div class="g-screenshot-annotator__text-editor" data-testid="shot-text-editor" @pointerdown.stop @click.stop>
    <textarea
      ref="textareaRef"
      v-model="draft"
      class="g-screenshot-annotator__textarea"
      :placeholder="t('ui.screenshotAnnotator.options.textPlaceholder')"
      :style="{ fontSize: (fontSize || 18) + 'px', color: color || undefined }"
      rows="3"
      data-testid="shot-text-input"
      @keydown="onKeydown"
    ></textarea>
    <div class="g-screenshot-annotator__text-editor-actions">
      <button
        type="button"
        class="g-screenshot-annotator__mini-btn g-screenshot-annotator__mini-btn--primary"
        data-testid="shot-text-confirm"
        @click="emit('confirm', draft)"
      >
        {{ t('ui.confirm.confirm') }}
      </button>
      <button
        type="button"
        class="g-screenshot-annotator__mini-btn"
        data-testid="shot-text-cancel"
        @click="emit('cancel')"
      >
        {{ t('ui.confirm.cancel') }}
      </button>
    </div>
  </div>
</template>

<style scoped src="./screenshotEditor.styles.css"></style>
