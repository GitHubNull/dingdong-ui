<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { SnapLine } from './annotationSnapping'
import type { GuideDragState, ScreenshotGuide } from './useScreenshotGuides'

const props = defineProps<{
  guides: ScreenshotGuide[]
  activeGuide: GuideDragState | null
  activeGuidePos: number | null
  snapLines: SnapLine[]
  scale: number
  imgWidth: number
  imgHeight: number
  interactive: boolean
  viewX: number
  viewY: number
  viewW: number
  viewH: number
}>()

const emit = defineEmits<{
  guidePointerDown: [e: PointerEvent, g: ScreenshotGuide]
  guideDblClick: [e: MouseEvent, g: ScreenshotGuide]
}>()

const { t } = useI18n()

function snapLineStyle(line: SnapLine) {
  return line.axis === 'x'
    ? { left: `${line.pos * props.scale}px` }
    : { top: `${line.pos * props.scale}px` }
}

function clampTip(val: number, min: number, max: number) {
  return Math.max(min, Math.max(min, max) >= min ? Math.min(val, Math.max(min, max)) : val)
}

function snapTipStyle(line: SnapLine) {
  const hasView = props.viewW > 0 && props.viewH > 0
  if (line.axis === 'x') {
    const left = hasView
      ? clampTip(line.pos * props.scale + 4, props.viewX + 4, props.viewX + props.viewW - 70)
      : Math.max(0, line.pos * props.scale + 4)
    const top = hasView ? props.viewY + 4 : 2
    return { left: `${left}px`, top: `${top}px` }
  }
  const left = hasView ? props.viewX + 4 : 2
  const top = hasView
    ? clampTip(line.pos * props.scale + 4, props.viewY + 4, props.viewY + props.viewH - 18)
    : Math.max(0, line.pos * props.scale + 4)
  return { left: `${left}px`, top: `${top}px` }
}

const guideTip = computed(() => {
  const act = props.activeGuide
  const pos = props.activeGuidePos
  if (!act || pos == null) return null
  return {
    axis: act.axis,
    outside: act.outside,
    label: act.outside ? t('ui.screenshotAnnotator.guide.deleteHint') : `${act.axis === 'x' ? 'X' : 'Y'} ${Math.round(pos)} px`
  }
})

const guideTipStyle = computed(() => {
  const info = guideTip.value
  if (!info || props.activeGuidePos == null) return {}
  const pos = props.activeGuidePos * props.scale + 6
  const hasView = props.viewW > 0 && props.viewH > 0
  if (info.axis === 'x') {
    const left = hasView ? clampTip(pos, props.viewX + 4, props.viewX + props.viewW - 90) : Math.max(0, pos)
    return { left: `${left}px`, top: `${hasView ? props.viewY + 4 : 2}px` }
  }
  const top = hasView ? clampTip(pos, props.viewY + 4, props.viewY + props.viewH - 18) : Math.max(0, pos)
  return { left: `${hasView ? props.viewX + 4 : 2}px`, top: `${top}px` }
})

function fireDown(e: Event, g: ScreenshotGuide) {
  emit('guidePointerDown', e as PointerEvent, g)
}
function fireDbl(e: Event, g: ScreenshotGuide) {
  emit('guideDblClick', e as MouseEvent, g)
}
</script>

<template>
  <template v-for="g in guides" :key="g.id">
    <div
      class="g-screenshot-annotator__guide"
      :class="[
        g.axis === 'x' ? 'g-screenshot-annotator__guide--v' : 'g-screenshot-annotator__guide--h',
        {
          'g-screenshot-annotator__guide--interactive': interactive,
          'g-screenshot-annotator__guide--dying': activeGuide && activeGuide.id === g.id && activeGuide.outside
        }
      ]"
      :style="g.axis === 'x' ? { left: `${g.pos * scale}px` } : { top: `${g.pos * scale}px` }"
      :data-testid="`shot-guide-${g.id}`"
      :data-guide-axis="g.axis"
      @pointerdown="fireDown($event, g)"
      @dblclick="fireDbl($event, g)"
    ></div>
  </template>
  <template v-for="(line, _idx) in snapLines" :key="`${line.axis}-${_idx}-${line.pos}`">
    <div
      class="g-screenshot-annotator__snap-line"
      :class="line.axis === 'x' ? 'g-screenshot-annotator__snap-line--v' : 'g-screenshot-annotator__snap-line--h'"
      :style="snapLineStyle(line)"
      :data-testid="`shot-snap-line-${line.axis}`"
      :data-snap-label="line.label"
    ></div>
    <div class="g-screenshot-annotator__snap-tip" :style="snapTipStyle(line)" :data-testid="`shot-snap-tip-${line.axis}`" :data-snap-label="line.label">
      {{ t(`ui.screenshotAnnotator.snap.${line.label}`) }}
    </div>
  </template>
  <div
    v-if="guideTip"
    class="g-screenshot-annotator__guide-tip"
    :class="{ 'g-screenshot-annotator__guide-tip--danger': guideTip.outside }"
    :style="guideTipStyle"
    data-testid="shot-guide-tip"
  >
    {{ guideTip.label }}
  </div>
</template>

<style scoped src="./screenshotChrome.styles.css"></style>
