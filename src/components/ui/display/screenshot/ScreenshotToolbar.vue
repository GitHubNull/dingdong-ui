<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdCheck, DdClose, DdCopy, DdDelete, DdImage, DdMinus, DdPlus, DdRedo, DdSave, DdUndo } from '../../icon/ddCompatIcons'
import { ZOOM_STEPS } from './useScreenshotViewport'
import ScreenshotOptionsBar from './ScreenshotOptionsBar.vue'
import ScreenshotToolIcon from './ScreenshotToolIcon.vue'
import ScreenshotToolbarTip from './ScreenshotToolbarTip.vue'
import type { ScreenshotStyleOptions, ScreenshotTool } from './annotationTypes'

const props = defineProps<{
  tool: ScreenshotTool
  optionsTool?: ScreenshotTool
  styleOptions: ScreenshotStyleOptions
  canUndo: boolean
  canRedo: boolean
  watermarkOpen: boolean
  snapEnabled?: boolean
  viewMode: 'fit' | 'actual' | 'zoom'
  viewZoom: number
  copyState: 'idle' | 'copied' | 'failed'
  shapeCount: number
}>()

const emit = defineEmits<{
  selectTool: [tool: ScreenshotTool]
  patchStyle: [patch: Partial<ScreenshotStyleOptions>]
  undo: []
  redo: []
  clear: []
  toggleWatermark: []
  openImage: []
  saveAs: []
  copy: []
  zoomStep: [dir: 1 | -1]
  centerView: []
  toggleSnap: []
  updateView: [mode: 'fit' | 'actual' | 'zoom', zoom?: number]
}>()

const { t } = useI18n()

const tools: ScreenshotTool[] = [
  'select', 'rect', 'ellipse', 'arrow', 'brush', 'highlighter', 'mosaic',
  'blackout', 'text', 'counter', 'eraser', 'magnifier'
]
const zoomSteps = ZOOM_STEPS

const copyStatusText = computed(() =>
  props.copyState === 'copied'
    ? t('ui.screenshotAnnotator.actions.copied')
    : props.copyState === 'failed'
      ? t('ui.screenshotAnnotator.actions.copyFailed')
      : t('ui.screenshotAnnotator.actions.copy')
)

function inputValue(e: Event): string {
  return (e.target as HTMLInputElement).value
}
</script>

<template>
  <div class="g-screenshot-annotator__toolbar" data-testid="shot-toolbar">
    <div class="g-screenshot-annotator__row">
      <div class="g-screenshot-annotator__group">
        <ScreenshotToolbarTip v-for="item in tools" :key="item" :content="t(`ui.screenshotAnnotator.tools.${item}`)">
          <button
            type="button"
            class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon"
            :class="{ 'g-screenshot-annotator__btn--active': tool === item }"
            :aria-label="t(`ui.screenshotAnnotator.tools.${item}`)"
            :data-testid="`shot-tool-${item}`"
            @click="emit('selectTool', item)"
          >
            <ScreenshotToolIcon :name="item" />
          </button>
        </ScreenshotToolbarTip>
      </div>

      <div class="g-screenshot-annotator__group g-screenshot-annotator__group--right">
        <ScreenshotToolbarTip :content="`${t('ui.screenshotAnnotator.actions.undo')} Ctrl+Z`">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :disabled="!canUndo" :aria-label="t('ui.screenshotAnnotator.actions.undo')" data-testid="shot-undo" @click="emit('undo')">
            <DdUndo :size="15" />
          </button>
        </ScreenshotToolbarTip>
        <ScreenshotToolbarTip :content="`${t('ui.screenshotAnnotator.actions.redo')} Ctrl+Y`">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :disabled="!canRedo" :aria-label="t('ui.screenshotAnnotator.actions.redo')" data-testid="shot-redo" @click="emit('redo')">
            <DdRedo :size="15" />
          </button>
        </ScreenshotToolbarTip>
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.clear')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :aria-label="t('ui.screenshotAnnotator.actions.clear')" data-testid="shot-clear" @click="emit('clear')">
            <DdDelete :size="15" />
          </button>
        </ScreenshotToolbarTip>
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.watermark')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :class="{ 'g-screenshot-annotator__btn--active': watermarkOpen }" :aria-label="t('ui.screenshotAnnotator.actions.watermark')" data-testid="shot-watermark-toggle" @click="emit('toggleWatermark')">
            <ScreenshotToolIcon name="watermark" />
          </button>
        </ScreenshotToolbarTip>

        <span class="g-screenshot-annotator__sep"></span>

        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.zoomOut')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :aria-label="t('ui.screenshotAnnotator.actions.zoomOut')" data-testid="shot-zoom-out" @click="emit('zoomStep', -1)">
            <DdMinus :size="15" />
          </button>
        </ScreenshotToolbarTip>
        <select
          class="g-screenshot-annotator__select"
          :value="viewMode === 'zoom' ? String(viewZoom) : ''"
          aria-label="zoom"
          data-testid="shot-zoom-select"
          @change="emit('updateView', 'zoom', Number(inputValue($event)) || 1)"
        >
          <option value="" disabled>--</option>
          <option v-for="z in zoomSteps" :key="z" :value="String(z)">{{ Math.round(z * 100) }}%</option>
        </select>
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.zoomIn')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :aria-label="t('ui.screenshotAnnotator.actions.zoomIn')" data-testid="shot-zoom-in" @click="emit('zoomStep', 1)">
            <DdPlus :size="15" />
          </button>
        </ScreenshotToolbarTip>
        <button type="button" class="g-screenshot-annotator__btn" :class="{ 'g-screenshot-annotator__btn--active': viewMode === 'fit' }" :title="t('ui.screenshotAnnotator.actions.zoomFit')" :aria-label="t('ui.screenshotAnnotator.actions.zoomFit')" data-testid="shot-zoom-fit" @click="emit('updateView', 'fit')">
          {{ t('ui.screenshotAnnotator.actions.zoomFit') }}
        </button>
        <button type="button" class="g-screenshot-annotator__btn" :class="{ 'g-screenshot-annotator__btn--active': viewMode === 'actual' }" :title="t('ui.screenshotAnnotator.actions.zoomActual')" :aria-label="t('ui.screenshotAnnotator.actions.zoomActual')" data-testid="shot-zoom-actual" @click="emit('updateView', 'actual')">
          1:1
        </button>
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.center')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :aria-label="t('ui.screenshotAnnotator.actions.center')" data-testid="shot-center-view" @click="emit('centerView')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="5.5" />
              <path d="M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5" />
            </svg>
          </button>
        </ScreenshotToolbarTip>
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.snap')">
          <button
            type="button"
            class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon"
            :class="{ 'g-screenshot-annotator__btn--active': snapEnabled }"
            :aria-label="t('ui.screenshotAnnotator.actions.snap')"
            :aria-pressed="snapEnabled ? 'true' : 'false'"
            data-testid="shot-snap-toggle"
            @click="emit('toggleSnap')"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 9h6M14 9h6M9 4v6M9 14v6" />
              <circle cx="9" cy="9" r="2.2" />
              <path d="M15 15h5M15 19h5" />
            </svg>
          </button>
        </ScreenshotToolbarTip>

        <span class="g-screenshot-annotator__sep"></span>

        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.openImage')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :aria-label="t('ui.screenshotAnnotator.actions.openImage')" data-testid="shot-open-image" @click="emit('openImage')">
            <DdImage :size="15" />
          </button>
        </ScreenshotToolbarTip>
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.saveAs')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :aria-label="t('ui.screenshotAnnotator.actions.saveAs')" data-testid="shot-save" @click="emit('saveAs')">
            <DdSave :size="15" />
          </button>
        </ScreenshotToolbarTip>
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.actions.copy')">
          <button type="button" class="g-screenshot-annotator__btn g-screenshot-annotator__btn--icon" :aria-label="t('ui.screenshotAnnotator.actions.copy')" data-testid="shot-copy" @click="emit('copy')">
            <DdCheck v-if="copyState === 'copied'" :size="15" />
            <DdClose v-else-if="copyState === 'failed'" :size="15" />
            <DdCopy v-else :size="15" />
            <span class="g-screenshot-annotator__sr-only" data-testid="shot-copy-status">{{ copyStatusText }}</span>
          </button>
        </ScreenshotToolbarTip>
        <span v-if="copyState !== 'idle'" class="g-screenshot-annotator__copy-badge" :class="{ 'g-screenshot-annotator__copy-badge--error': copyState === 'failed' }">
          {{ copyStatusText }}
        </span>
      </div>
    </div>

    <ScreenshotOptionsBar
      :tool="optionsTool ?? tool"
      :style-options="styleOptions"
      :shape-count="shapeCount"
      @patch-style="(p) => emit('patchStyle', p)"
    />
  </div>
</template>

<style scoped src="./screenshotToolbar.styles.css"></style>
