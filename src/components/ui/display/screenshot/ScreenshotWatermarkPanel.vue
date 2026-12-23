<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { DEFAULT_WATERMARK, type ScreenshotWatermark } from './annotationTypes'
import { toHexColor } from './annotationGeometry'

const props = defineProps<{ modelValue: ScreenshotWatermark }>()
const emit = defineEmits<{ patch: [value: Partial<ScreenshotWatermark>] }>()
const { t } = useI18n()

const density = computed(() => {
  const gx = Math.max(1, props.modelValue.gapX ?? 200)
  const raw = 3 - Math.log2(gx / 200)
  return Math.min(5, Math.max(1, Math.round(raw * 2) / 2))
})

function num(e: Event, fallback: number): number {
  const v = Number((e.target as HTMLInputElement).value)
  return Number.isFinite(v) ? v : fallback
}

function patch(part: Partial<ScreenshotWatermark>) {
  emit('patch', part)
}

function patchDensity(e: Event) {
  const d = Math.min(5, Math.max(1, num(e, 3)))
  const gapX = Math.min(800, Math.max(60, Math.round(200 * Math.pow(2, 3 - d))))
  const gapY = Math.min(800, Math.max(40, Math.round(gapX * 130 / 200)))
  patch({ gapX, gapY })
}
</script>

<template>
  <div class="g-screenshot-annotator__wm-panel" data-testid="shot-watermark-panel">
    <div class="g-screenshot-annotator__wm-title">{{ t('ui.screenshotAnnotator.watermark.title') }}</div>
    <label class="g-screenshot-annotator__wm-item">
      <button
        type="button"
        role="switch"
        :aria-checked="modelValue.enabled ? 'true' : 'false'"
        class="g-screenshot-annotator__switch"
        :class="{ 'g-screenshot-annotator__switch--on': modelValue.enabled }"
        data-testid="shot-wm-enabled"
        @click="patch({ enabled: !modelValue.enabled })"
      >
        <span class="g-screenshot-annotator__switch-thumb"></span>
      </button>
      <span>{{ t('ui.screenshotAnnotator.watermark.enabled') }}</span>
    </label>

    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.text') }}</span>
      <input
        type="text"
        class="g-screenshot-annotator__input"
        :value="modelValue.text ?? ''"
        :placeholder="t('ui.screenshotAnnotator.watermark.textPlaceholder')"
        data-testid="shot-wm-text"
        @input="patch({ text: ($event.target as HTMLInputElement).value })"
      />
    </label>

    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.color') }}</span>
      <input
        type="color"
        class="g-screenshot-annotator__color-input"
        :value="toHexColor(modelValue.color, '75,85,99')"
        data-testid="shot-wm-color"
        @input="patch({ color: ($event.target as HTMLInputElement).value })"
      />
    </label>

    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.fontSize') }}</span>
      <input
        type="number"
        min="10"
        max="120"
        class="g-screenshot-annotator__input g-screenshot-annotator__input--xs"
        :value="modelValue.fontSize ?? DEFAULT_WATERMARK.fontSize"
        data-testid="shot-wm-font-size"
        @input="patch({ fontSize: Math.max(8, num($event, 22)) })"
      />
    </label>

    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.opacity') }}</span>
      <input
        type="range"
        min="0.02"
        max="1"
        step="0.02"
        :value="modelValue.opacity ?? 0.16"
        data-testid="shot-wm-opacity"
        @input="patch({ opacity: Math.min(1, Math.max(0.01, num($event, 0.16))) })"
      />
      <span class="g-screenshot-annotator__muted">{{ Math.round((modelValue.opacity ?? 0.16) * 100) }}%</span>
    </label>

    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.angle') }}</span>
      <input
        type="number"
        min="-90"
        max="90"
        class="g-screenshot-annotator__input g-screenshot-annotator__input--xs"
        :value="modelValue.angle ?? -30"
        data-testid="shot-wm-angle"
        @input="patch({ angle: num($event, -30) })"
      />
    </label>

    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.density') }}</span>
      <input
        type="range"
        min="1"
        max="5"
        step="0.5"
        :value="density"
        :aria-label="t('ui.screenshotAnnotator.watermark.density')"
        data-testid="shot-wm-density"
        @input="patchDensity"
      />
      <span class="g-screenshot-annotator__muted">{{ t('ui.screenshotAnnotator.watermark.densitySparse') }} → {{ t('ui.screenshotAnnotator.watermark.densityDense') }}</span>
    </label>

    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.gapX') }}</span>
      <input
        type="number"
        min="60"
        max="800"
        class="g-screenshot-annotator__input g-screenshot-annotator__input--xs"
        :value="modelValue.gapX ?? 200"
        data-testid="shot-wm-gap-x"
        @input="patch({ gapX: Math.max(60, num($event, 200)) })"
      />
    </label>
    <label class="g-screenshot-annotator__wm-item">
      <span>{{ t('ui.screenshotAnnotator.watermark.gapY') }}</span>
      <input
        type="number"
        min="40"
        max="800"
        class="g-screenshot-annotator__input g-screenshot-annotator__input--xs"
        :value="modelValue.gapY ?? 130"
        data-testid="shot-wm-gap-y"
        @input="patch({ gapY: Math.max(40, num($event, 130)) })"
      />
    </label>
  </div>
</template>

<style scoped src="./screenshotToolbar.styles.css"></style>
