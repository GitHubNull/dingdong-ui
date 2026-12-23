<template>
  <GModal
    :model-value="modelValue"
    size="xlarge"
    :title="t('ui.httpViewer.screenshot.modalTitle')"
    :maximizable="true"
    :persist-maximize="true"
    draggable
    resizable
    compact-header
    body-class="g-modal__body--flush"
    data-testid="http-screenshot-modal"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="g-http-shot-host">
      <GScreenshotAnnotator
        v-if="modelValue && image"
        :image="image"
        :filename="filename"
        :services="services"
        :watermark="watermark"
        fill
        class="g-http-shot-host__editor"
        data-testid="http-screenshot-annotator"
        @save="(p) => emit('saved', p)"
        @copy="(ok) => emit('copied', ok)"
      />
    </div>
  </GModal>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import GModal from '../feedback/GModal.vue'
import GScreenshotAnnotator from './GScreenshotAnnotator.vue'
import type { ScreenshotSavePayload, ScreenshotServices, ScreenshotWatermark } from './screenshot/annotationTypes'

withDefaults(defineProps<{
  modelValue: boolean
  image?: string | Blob | HTMLCanvasElement | null
  filename?: string
  services?: ScreenshotServices
  watermark?: ScreenshotWatermark
}>(), {
  image: null,
  filename: 'http-message.png',
  services: undefined,
  watermark: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  saved: [payload: ScreenshotSavePayload]
  copied: [success: boolean]
}>()

const { t } = useI18n()
</script>

<style scoped>
.g-http-shot-host {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  background: rgb(var(--c-gray-100, 243 244 246));
}

.g-http-shot-host__editor {
  flex: 1 1 0%;
  min-height: 0;
}
</style>
