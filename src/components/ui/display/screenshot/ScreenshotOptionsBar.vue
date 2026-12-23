<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { canvasColor } from '../httpUtils/canvasColor'
import { toHexColor } from './annotationGeometry'
import ScreenshotOptionIcon from './ScreenshotOptionIcon.vue'
import ScreenshotToolbarTip from './ScreenshotToolbarTip.vue'
import {
  COLOR_SWATCHES,
  COUNTER_COLOR_PAIRS,
  HIGHLIGHTER_SWATCHES,
  type ScreenshotArrowDirection,
  type ScreenshotArrowHead,
  type ScreenshotLineStyle,
  type ScreenshotStyleOptions,
  type ScreenshotTextAlign,
  type ScreenshotTool
} from './annotationTypes'

const props = defineProps<{
  tool: ScreenshotTool
  styleOptions: ScreenshotStyleOptions
  shapeCount: number
}>()

const activeStartHead = computed<ScreenshotArrowHead>(() =>
  props.styleOptions.arrowStartHead ?? props.styleOptions.arrowHead
)

const emit = defineEmits<{
  patchStyle: [patch: Partial<ScreenshotStyleOptions>]
}>()

const { t } = useI18n()

const colorTools: ScreenshotTool[] = ['rect', 'ellipse', 'arrow', 'brush', 'text', 'magnifier']
const widthTools: ScreenshotTool[] = ['rect', 'ellipse', 'arrow', 'magnifier']
const dirs: ScreenshotArrowDirection[] = ['none', 'single', 'both']
const heads: ScreenshotArrowHead[] = ['triangle', 'circle', 'square']
const lineStyles: ScreenshotLineStyle[] = ['straight', 'curve', 'polyline']
const aligns: ScreenshotTextAlign[] = ['left', 'center', 'right']
const bgPresets = [
  { key: 'white', color: 'rgb(var(--c-white, 255 255 255))' },
  { key: 'yellow', color: 'rgb(var(--c-yellow-200, 254 240 138))' },
  { key: 'blue', color: 'rgb(var(--c-blue-100, 219 234 254))' }
]

const dirLabel = (d: ScreenshotArrowDirection) =>
  d === 'none'
    ? t('ui.screenshotAnnotator.options.dirNone')
    : d === 'single'
      ? t('ui.screenshotAnnotator.options.dirSingle')
      : t('ui.screenshotAnnotator.options.dirBoth')
const headLabel = (h: ScreenshotArrowHead) =>
  h === 'triangle'
    ? t('ui.screenshotAnnotator.options.headTriangle')
    : h === 'circle'
      ? t('ui.screenshotAnnotator.options.headCircle')
      : t('ui.screenshotAnnotator.options.headSquare')
const startHeadLabel = (h: ScreenshotArrowHead) =>
  `${t('ui.screenshotAnnotator.options.startHead')}: ${headLabel(h)}`
const styleLabel = (s: ScreenshotLineStyle) =>
  s === 'straight'
    ? t('ui.screenshotAnnotator.options.styleStraight')
    : s === 'curve'
      ? t('ui.screenshotAnnotator.options.styleCurve')
      : t('ui.screenshotAnnotator.options.stylePolyline')
const alignLabel = (a: ScreenshotTextAlign) =>
  a === 'left'
    ? t('ui.screenshotAnnotator.options.alignLeft')
    : a === 'center'
      ? t('ui.screenshotAnnotator.options.alignCenter')
      : t('ui.screenshotAnnotator.options.alignRight')
const pairLabel = (key: string) => t(`ui.screenshotAnnotator.options.counterPairs.${key}`)

function clampInt(raw: string, min: number, max: number, fallback: number): number {
  const n = Number(raw)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.round(n)))
}
function inputValue(e: Event): string {
  return (e.target as HTMLInputElement).value
}
function onBoundedNumber(e: Event, min: number, max: number, fallback: number, key: 'lineWidth' | 'brushWidth') {
  const val = clampInt(inputValue(e), min, max, fallback)
  ;(e.target as HTMLInputElement).value = String(val)
  emit('patchStyle', { [key]: val })
}
function onHighlighterWidth(e: Event) {
  const val = clampInt(inputValue(e), 4, 48, 18)
  ;(e.target as HTMLInputElement).value = String(val)
  emit('patchStyle', { highlighterWidth: val })
}
</script>

<template>
  <div class="g-screenshot-annotator__row g-screenshot-annotator__row--options" data-testid="shot-options-row">
    <template v-if="colorTools.includes(tool)">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.color') }}</span>
      <div class="g-screenshot-annotator__swatches">
        <button
          v-for="s in COLOR_SWATCHES"
          :key="s.key"
          type="button"
          class="g-screenshot-annotator__swatch"
          :class="{ 'g-screenshot-annotator__swatch--active': styleOptions.color === s.color }"
          :style="{ backgroundColor: canvasColor(s.color) }"
          :data-testid="`shot-color-swatch-${s.key}`"
          :aria-label="s.key"
          @click="emit('patchStyle', { color: s.color })"
        ></button>
      </div>
      <input
        type="color"
        class="g-screenshot-annotator__color-input"
        :value="toHexColor(styleOptions.color)"
        data-testid="shot-color-input"
        aria-label="color"
        @input="emit('patchStyle', { color: inputValue($event) })"
      />
    </template>

    <template v-if="widthTools.includes(tool)">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.lineWidth') }}</span>
      <div class="g-screenshot-annotator__slider-group">
        <span class="g-screenshot-annotator__stroke-preview" :style="{ height: `${styleOptions.lineWidth}px` }"></span>
        <input
          type="range"
          min="1"
          max="20"
          step="1"
          class="g-screenshot-annotator__range"
          :value="styleOptions.lineWidth"
          aria-label="lineWidth"
          data-testid="shot-line-width-range"
          @input="emit('patchStyle', { lineWidth: clampInt(inputValue($event), 1, 20, 2) })"
        />
        <div class="g-screenshot-annotator__num-wrap">
          <input
            type="number"
            min="1"
            max="20"
            step="1"
            class="g-screenshot-annotator__input g-screenshot-annotator__num-input"
            :value="styleOptions.lineWidth"
            data-testid="shot-line-width-number"
            @change="onBoundedNumber($event, 1, 20, styleOptions.lineWidth, 'lineWidth')"
          />
          <span class="g-screenshot-annotator__unit">px</span>
        </div>
      </div>
    </template>

    <template v-if="tool === 'brush'">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.lineWidth') }}</span>
      <div class="g-screenshot-annotator__slider-group">
        <span
          class="g-screenshot-annotator__brush-dot"
          :style="{ width: `${Math.min(20, styleOptions.brushWidth)}px`, height: `${Math.min(20, styleOptions.brushWidth)}px` }"
        ></span>
        <input
          type="range"
          min="1"
          max="40"
          step="1"
          class="g-screenshot-annotator__range"
          :value="styleOptions.brushWidth"
          aria-label="brushWidth"
          data-testid="shot-brush-width-range"
          @input="emit('patchStyle', { brushWidth: clampInt(inputValue($event), 1, 40, 3) })"
        />
        <div class="g-screenshot-annotator__num-wrap">
          <input
            type="number"
            min="1"
            max="40"
            step="1"
            class="g-screenshot-annotator__input g-screenshot-annotator__num-input"
            :value="styleOptions.brushWidth"
            data-testid="shot-brush-width-number"
            @change="onBoundedNumber($event, 1, 40, styleOptions.brushWidth, 'brushWidth')"
          />
          <span class="g-screenshot-annotator__unit">px</span>
        </div>
      </div>
    </template>

    <template v-if="tool === 'highlighter'">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.highlighterColor') }}</span>
      <div class="g-screenshot-annotator__swatches">
        <button
          v-for="s in HIGHLIGHTER_SWATCHES"
          :key="s.key"
          type="button"
          class="g-screenshot-annotator__swatch"
          :class="{ 'g-screenshot-annotator__swatch--active': styleOptions.highlighterColor === s.color }"
          :style="{ backgroundColor: canvasColor(s.color) }"
          :data-testid="`shot-highlighter-swatch-${s.key}`"
          :aria-label="s.key"
          @click="emit('patchStyle', { highlighterColor: s.color })"
        ></button>
      </div>
      <input
        type="color"
        class="g-screenshot-annotator__color-input"
        :value="toHexColor(styleOptions.highlighterColor, '253,224,71')"
        data-testid="shot-highlighter-color"
        aria-label="highlighter color"
        @input="emit('patchStyle', { highlighterColor: inputValue($event) })"
      />

      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.highlighterWidth') }}</span>
      <div class="g-screenshot-annotator__slider-group">
        <span class="g-screenshot-annotator__stroke-preview" :style="{ height: `${Math.min(20, styleOptions.highlighterWidth)}px` }"></span>
        <input
          type="range"
          min="4"
          max="48"
          step="1"
          class="g-screenshot-annotator__range"
          :value="styleOptions.highlighterWidth"
          aria-label="highlighterWidth"
          data-testid="shot-highlighter-width-range"
          @input="emit('patchStyle', { highlighterWidth: clampInt(inputValue($event), 4, 48, 18) })"
        />
        <div class="g-screenshot-annotator__num-wrap">
          <input
            type="number"
            min="4"
            max="48"
            step="1"
            class="g-screenshot-annotator__input g-screenshot-annotator__num-input"
            :value="styleOptions.highlighterWidth"
            data-testid="shot-highlighter-width-number"
            @change="onHighlighterWidth"
          />
          <span class="g-screenshot-annotator__unit">px</span>
        </div>
      </div>
    </template>

    <template v-if="tool === 'arrow'">
      <div class="g-screenshot-annotator__seg" role="group" :aria-label="t('ui.screenshotAnnotator.options.arrowDirection')">
        <ScreenshotToolbarTip v-for="d in dirs" :key="d" :content="dirLabel(d)" class="g-screenshot-annotator__seg-wrap">
          <button
            type="button"
            class="g-screenshot-annotator__seg-btn"
            :class="{ 'g-screenshot-annotator__seg-btn--active': styleOptions.arrowDirection === d }"
            :aria-label="dirLabel(d)"
            :data-testid="`shot-arrow-dir-${d}`"
            @click="emit('patchStyle', { arrowDirection: d })"
          >
            <ScreenshotOptionIcon :name="`dir-${d}`" />
          </button>
        </ScreenshotToolbarTip>
      </div>

      <template v-if="styleOptions.arrowDirection !== 'none'">
        <div class="g-screenshot-annotator__seg" role="group" :aria-label="t('ui.screenshotAnnotator.options.arrowHead')">
          <ScreenshotToolbarTip v-for="h in heads" :key="h" :content="headLabel(h)" class="g-screenshot-annotator__seg-wrap">
            <button
              type="button"
              class="g-screenshot-annotator__seg-btn"
              :class="{ 'g-screenshot-annotator__seg-btn--active': styleOptions.arrowHead === h }"
              :aria-label="headLabel(h)"
              :data-testid="`shot-arrow-head-${h}`"
              @click="emit('patchStyle', { arrowHead: h })"
            >
              <ScreenshotOptionIcon :name="`head-${h}`" />
            </button>
          </ScreenshotToolbarTip>
        </div>

        <div
          v-if="styleOptions.arrowDirection === 'both'"
          class="g-screenshot-annotator__seg"
          role="group"
          :aria-label="t('ui.screenshotAnnotator.options.startHead')"
          data-testid="shot-arrow-start-head-group"
        >
          <ScreenshotToolbarTip v-for="h in heads" :key="h" :content="startHeadLabel(h)" class="g-screenshot-annotator__seg-wrap">
            <button
              type="button"
              class="g-screenshot-annotator__seg-btn"
              :class="{ 'g-screenshot-annotator__seg-btn--active': activeStartHead === h }"
              :aria-label="startHeadLabel(h)"
              :data-testid="`shot-arrow-start-head-${h}`"
              @click="emit('patchStyle', { arrowStartHead: h })"
            >
              <ScreenshotOptionIcon :name="`head-${h}`" />
            </button>
          </ScreenshotToolbarTip>
        </div>
      </template>

      <div class="g-screenshot-annotator__seg" role="group" :aria-label="t('ui.screenshotAnnotator.options.lineStyle')">
        <ScreenshotToolbarTip v-for="s in lineStyles" :key="s" :content="styleLabel(s)" class="g-screenshot-annotator__seg-wrap">
          <button
            type="button"
            class="g-screenshot-annotator__seg-btn"
            :class="{ 'g-screenshot-annotator__seg-btn--active': styleOptions.lineStyle === s }"
            :aria-label="styleLabel(s)"
            :data-testid="`shot-line-style-${s}`"
            @click="emit('patchStyle', { lineStyle: s })"
          >
            <ScreenshotOptionIcon :name="`style-${s}`" />
          </button>
        </ScreenshotToolbarTip>
      </div>
    </template>

    <template v-if="tool === 'text'">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.fontSize') }}</span>
      <input
        type="number"
        min="10"
        max="120"
        class="g-screenshot-annotator__input g-screenshot-annotator__input--xs"
        :value="styleOptions.fontSize"
        data-testid="shot-font-size"
        @input="emit('patchStyle', { fontSize: Math.max(8, Number(inputValue($event)) || 18) })"
      />
      <div class="g-screenshot-annotator__seg">
        <ScreenshotToolbarTip :content="t('ui.screenshotAnnotator.options.bold')" class="g-screenshot-annotator__seg-wrap">
          <button
            type="button"
            class="g-screenshot-annotator__seg-btn"
            :class="{ 'g-screenshot-annotator__seg-btn--active': styleOptions.bold }"
            :aria-label="t('ui.screenshotAnnotator.options.bold')"
            data-testid="shot-text-bold"
            @click="emit('patchStyle', { bold: !styleOptions.bold })"
          >
            <span class="g-screenshot-annotator__bold-b">B</span>
          </button>
        </ScreenshotToolbarTip>
        <ScreenshotToolbarTip v-for="a in aligns" :key="a" :content="alignLabel(a)" class="g-screenshot-annotator__seg-wrap">
          <button
            type="button"
            class="g-screenshot-annotator__seg-btn"
            :class="{ 'g-screenshot-annotator__seg-btn--active': styleOptions.align === a }"
            :aria-label="alignLabel(a)"
            :data-testid="`shot-text-align-${a}`"
            @click="emit('patchStyle', { align: a })"
          >
            <ScreenshotOptionIcon :name="`align-${a}`" />
          </button>
        </ScreenshotToolbarTip>
      </div>
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.bgColor') }}</span>
      <button type="button" class="g-screenshot-annotator__chip" :class="{ 'g-screenshot-annotator__chip--active': styleOptions.bgColor === '' }" data-testid="shot-bg-none" @click="emit('patchStyle', { bgColor: '' })">
        {{ t('ui.screenshotAnnotator.options.bgNone') }}
      </button>
      <button
        v-for="b in bgPresets"
        :key="b.key"
        type="button"
        class="g-screenshot-annotator__swatch"
        :class="{ 'g-screenshot-annotator__swatch--active': styleOptions.bgColor === b.color }"
        :style="{ backgroundColor: canvasColor(b.color) }"
        :data-testid="`shot-bg-swatch-${b.key}`"
        :aria-label="b.key"
        @click="emit('patchStyle', { bgColor: b.color })"
      ></button>
      <input
        type="color"
        class="g-screenshot-annotator__color-input"
        :value="toHexColor(styleOptions.bgColor, '255,255,255')"
        data-testid="shot-bg-color"
        aria-label="background color"
        @input="emit('patchStyle', { bgColor: inputValue($event) })"
      />
    </template>

    <template v-if="tool === 'counter'">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.counterColor') }}</span>
      <div class="g-screenshot-annotator__swatches">
        <ScreenshotToolbarTip v-for="(p, idx) in COUNTER_COLOR_PAIRS" :key="p.key" :content="pairLabel(p.key)">
          <button
            type="button"
            class="g-screenshot-annotator__pair"
            :class="{ 'g-screenshot-annotator__pair--active': styleOptions.counterBgColor === p.bgColor && styleOptions.counterColor === p.color }"
            :style="{ backgroundColor: canvasColor(p.bgColor), color: canvasColor(p.color) }"
            :aria-label="pairLabel(p.key)"
            :data-testid="`shot-counter-pair-${p.key}`"
            @click="emit('patchStyle', { counterBgColor: p.bgColor, counterColor: p.color })"
          >
            {{ idx + 1 }}
          </button>
        </ScreenshotToolbarTip>
      </div>
    </template>

    <template v-if="tool === 'mosaic'">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.blockSize') }}</span>
      <div class="g-screenshot-annotator__slider-group">
        <input
          type="range"
          min="2"
          max="80"
          step="1"
          class="g-screenshot-annotator__range"
          :value="styleOptions.blockSize"
          aria-label="blockSize"
          data-testid="shot-block-size-range"
          @input="emit('patchStyle', { blockSize: clampInt(inputValue($event), 2, 80, 12) })"
        />
        <input
          type="number"
          min="2"
          max="80"
          class="g-screenshot-annotator__input g-screenshot-annotator__input--xs"
          :value="styleOptions.blockSize"
          data-testid="shot-block-size"
          @input="emit('patchStyle', { blockSize: Math.max(2, Number(inputValue($event)) || 12) })"
        />
      </div>
    </template>

    <template v-if="tool === 'magnifier'">
      <span class="g-screenshot-annotator__label">{{ t('ui.screenshotAnnotator.options.zoom') }}</span>
      <button
        v-for="z in [1.5, 2, 3, 4]"
        :key="z"
        type="button"
        class="g-screenshot-annotator__chip"
        :class="{ 'g-screenshot-annotator__chip--active': styleOptions.zoom === z }"
        :data-testid="`shot-magnifier-zoom-${z}`"
        @click="emit('patchStyle', { zoom: z })"
      >
        {{ z }}x
      </button>
    </template>

    <span class="g-screenshot-annotator__spacer"></span>
    <span class="g-screenshot-annotator__status" data-testid="shot-shape-count">
      {{ t('ui.screenshotAnnotator.status.shapeCount', { count: shapeCount }) }}
    </span>
  </div>
</template>

<style scoped src="./screenshotToolbar.styles.css"></style>
