<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DdImage } from '../icon/ddCompatIcons'
import ScreenshotToolbar from './screenshot/ScreenshotToolbar.vue'
import ScreenshotWatermarkPanel from './screenshot/ScreenshotWatermarkPanel.vue'
import ScreenshotTextEditor from './screenshot/ScreenshotTextEditor.vue'
import ScreenshotCounterEditor from './screenshot/ScreenshotCounterEditor.vue'
import ScreenshotRuler from './screenshot/ScreenshotRuler.vue'
import ScreenshotMinimap from './screenshot/ScreenshotMinimap.vue'
import ScreenshotStageOverlays from './screenshot/ScreenshotStageOverlays.vue'
import { applyStylePatchToShape, shapeToStyleOptions } from './screenshot/annotationEditing'
import { useScreenshotViewport } from './screenshot/useScreenshotViewport'
import { useScreenshotGuides } from './screenshot/useScreenshotGuides'
import type { SnapLine } from './screenshot/annotationSnapping'
import {
  canRedoHistory, canUndoHistory, cloneShapes, createHistory, pushHistory, redoHistory, undoHistory
} from './screenshot/annotationHistory'
import { renderScene } from './screenshot/annotationRender'
import {
  canvasToBlob, composeExportCanvas, copyCanvas, loadSourceToCanvas, normalizePngFilename, safeContext, safeToDataUrl
} from './screenshot/annotationExport'
import { useAnnotationInteraction } from './screenshot/useAnnotationInteraction'
import {
  DEFAULT_STYLE_OPTIONS, DEFAULT_WATERMARK,
  type ScreenshotAnnotatorProps, type ScreenshotSavePayload, type ScreenshotShape,
  type ScreenshotStyleOptions, type ScreenshotTool, type ScreenshotWatermark
} from './screenshot/annotationTypes'

const props = withDefaults(defineProps<ScreenshotAnnotatorProps>(), {
  image: null,
  pixelRatio: 1,
  filename: 'screenshot.png',
  maxHistory: 50,
  services: null,
  toolbar: true,
  fill: false
})

const emit = defineEmits<{
  save: [payload: ScreenshotSavePayload]
  copy: [success: boolean]
  'update:watermark': [value: ScreenshotWatermark]
  ready: [size: { width: number; height: number }]
  error: [message: string]
}>()

const { t } = useI18n()
const rootRef = ref<HTMLElement | null>(null)
const displayCanvas = ref<HTMLCanvasElement | null>(null)
const workspaceRef = ref<HTMLElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const hasBase = ref(false)
const imgWidth = ref(0)
const imgHeight = ref(0)
const baseCanvas = shallowRef<HTMLCanvasElement | null>(null)
let loadToken = 0

const tool = ref<ScreenshotTool>('rect')
const styleOptions = reactive<ScreenshotStyleOptions>({ ...DEFAULT_STYLE_OPTIONS })
const wmState = ref<ScreenshotWatermark>({ ...DEFAULT_WATERMARK, ...(props.watermark || {}) })
const watermarkOpen = ref(false)
const snapEnabled = ref(true)
const snapLines = ref<SnapLine[]>([])
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
let copyTimer: ReturnType<typeof setTimeout> | undefined

const historyState = ref(createHistory())
const canUndo = computed(() => canUndoHistory(historyState.value))
const canRedo = computed(() => canRedoHistory(historyState.value))

function redraw() {
  const canvas = displayCanvas.value
  if (!canvas || !hasBase.value) return
  if (canvas.width !== imgWidth.value) canvas.width = imgWidth.value
  if (canvas.height !== imgHeight.value) canvas.height = imgHeight.value
  const ctx = safeContext(canvas)
  if (!ctx) return
  renderScene(ctx, {
    width: imgWidth.value,
    height: imgHeight.value,
    baseCanvas: baseCanvas.value,
    shapes: shapes.value,
    watermark: wmState.value,
    draft: inter.activeDraft.value,
    selectedShape: inter.selectedShape.value
  })
}

let lastPatch = { id: '', at: 0 }

function commitShapes(next: ScreenshotShape[]) {
  inter.liveEraseShapes.value = null
  inter.liveEditShapes.value = null
  lastPatch = { id: '', at: 0 }
  historyState.value = pushHistory(historyState.value, next, props.maxHistory)
  inter.pruneSelection()
  redraw()
}

function undo() {
  historyState.value = undoHistory(historyState.value)
  lastPatch = { id: '', at: 0 }
  inter.clearTransient()
  inter.pruneSelection()
  redraw()
}

function redo() {
  historyState.value = redoHistory(historyState.value)
  lastPatch = { id: '', at: 0 }
  inter.clearTransient()
  inter.pruneSelection()
  redraw()
}

const shapes = computed(() => inter.liveEraseShapes.value ?? inter.liveEditShapes.value ?? historyState.value.present)
const viewport = useScreenshotViewport({ imgWidth, imgHeight, hasBase, workspaceRef, stageRef, canvasRef: displayCanvas })
const {
  viewMode, viewZoom, scale, layout, pointer, viewportRect,
  updateView, zoomStep, centerView, navigateToImagePoint, updatePointer, clearPointer, resetView
} = viewport
const {
  guides: guideLines, activeGuide, clearGuides, onRulerPointerDown, onGuidePointerDown, onGuideDblClick
} = useScreenshotGuides({
  imgWidth, imgHeight, scale, canvasRef: displayCanvas, hasBase,
  canManipulate: () => tool.value === 'select'
})
const inter = useAnnotationInteraction({
  tool,
  styleOptions,
  displayShapes: shapes,
  hasBase,
  displayCanvas,
  imgWidth,
  imgHeight,
  watermarkOpen,
  commitShapes,
  redraw,
  undo,
  redo,
  snapEnabled,
  viewScale: scale,
  guides: guideLines,
  setSnapLines: (lines) => { snapLines.value = lines }
})

const effectiveTool = computed<ScreenshotTool>(() =>
  inter.selectedShape.value ? (inter.selectedShape.value.type as ScreenshotTool) : tool.value
)
const effectiveStyleOptions = computed<ScreenshotStyleOptions>(() =>
  inter.selectedShape.value ? shapeToStyleOptions(inter.selectedShape.value, styleOptions) : styleOptions
)

const canvasStyle = computed<Record<string, string>>(() => ({
  cursor: inter.cursorStyle.value,
  width: `${imgWidth.value * scale.value}px`,
  height: `${imgHeight.value * scale.value}px`,
  maxWidth: 'none'
}))

const activeGuidePos = computed(() => {
  const act = activeGuide.value
  if (!act) return null
  return guideLines.value.find((item) => item.id === act.id)?.pos ?? null
})

function onCanvasPointerMove(e: PointerEvent) {
  inter.onPointerMove(e)
  updatePointer(e)
}
function onCanvasWheel(e: WheelEvent) {
  viewport.onWheel(e)
}
function onMinimapNavigate(p: { x: number; y: number }) {
  navigateToImagePoint(p.x, p.y)
}

function clearShapes() {
  if (historyState.value.present.length === 0 && !inter.liveEraseShapes.value?.length) return
  commitShapes([])
}

function getShapes(): ScreenshotShape[] {
  return cloneShapes(historyState.value.present)
}

function setShapes(next: ScreenshotShape[]) {
  commitShapes(Array.isArray(next) ? next : [])
}

function clearBase() {
  baseCanvas.value = null
  hasBase.value = false
  imgWidth.value = 0
  imgHeight.value = 0
  clearGuides()
  resetView()
  inter.clearTransient()
  inter.clearSelection()
  redraw()
}

function applyLoadedCanvas(off: HTMLCanvasElement, width: number, height: number) {
  baseCanvas.value = off
  imgWidth.value = width
  imgHeight.value = height
  hasBase.value = width > 0 && height > 0
  historyState.value = createHistory()
  clearGuides()
  resetView()
  inter.clearTransient()
  inter.clearSelection()
  if (hasBase.value) {
    emit('ready', { width, height })
    redraw()
    void nextTick(redraw)
  }
}

async function loadImage(source: string | Blob | HTMLCanvasElement): Promise<void> {
  const token = ++loadToken
  if (typeof HTMLCanvasElement !== 'undefined' && source instanceof HTMLCanvasElement) {
    const copied = copyCanvas(source)
    applyLoadedCanvas(copied.canvas, copied.width, copied.height)
    return
  }
  const loaded = await loadSourceToCanvas(source)
  if (token !== loadToken) return
  applyLoadedCanvas(loaded.canvas, loaded.width, loaded.height)
}

watch(() => props.image, (val, old) => {
  if (val) loadImage(val).catch((err) => emit('error', err instanceof Error ? err.message : String(err)))
  else if (old) clearBase()
}, { immediate: true })

watch(() => props.watermark, (val) => {
  if (!val) return
  wmState.value = { ...wmState.value, ...val }
  redraw()
}, { deep: true })

function patchWatermark(part: Partial<ScreenshotWatermark>) {
  wmState.value = { ...wmState.value, ...part }
  emit('update:watermark', { ...wmState.value })
  redraw()
}

function patchStyle(part: Partial<ScreenshotStyleOptions>) {
  const selected = inter.selectedShape.value
  if (!selected) {
    Object.assign(styleOptions, part)
    redraw()
    return
  }
  const updated = applyStylePatchToShape(selected, part)
  if (updated === selected) return
  const next = shapes.value.map((s) => (s.id === selected.id ? updated : s))
  const now = Date.now()
  if (lastPatch.id === selected.id && now - lastPatch.at < 600 && historyState.value.past.length > 0) {
    // 连续调整同一选中对象（如拖动滑块）合并为单步撤销
    historyState.value = { past: historyState.value.past, present: cloneShapes(next), future: [] }
  } else {
    historyState.value = pushHistory(historyState.value, next, props.maxHistory)
  }
  lastPatch = { id: selected.id, at: now }
  redraw()
}

function openFileDialog() {
  fileInput.value?.click()
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) loadFile(file)
  input.value = ''
}

function onDrop(e: DragEvent) {
  const file = e.dataTransfer?.files?.[0]
  if (file) loadFile(file)
}

function loadFile(file: Blob) {
  loadImage(file).catch((err) => emit('error', err instanceof Error ? err.message : String(err)))
}

function getExportCanvas(): HTMLCanvasElement | null {
  if (!baseCanvas.value || !hasBase.value) return null
  return composeExportCanvas(baseCanvas.value, historyState.value.present, wmState.value, props.pixelRatio)
}

async function saveAs(filename?: string): Promise<void> {
  const canvas = getExportCanvas()
  if (!canvas) return
  const name = normalizePngFilename(filename || props.filename)
  const dataUrl = safeToDataUrl(canvas)
  const blob = await canvasToBlob(canvas)
  if (blob && props.services?.saveBlob) {
    try {
      await props.services.saveBlob(blob, name)
    } catch (err) {
      emit('error', err instanceof Error ? err.message : String(err))
    }
  } else {
    let href = dataUrl
    let objectUrl = ''
    try {
      if (blob && typeof URL.createObjectURL === 'function') {
        objectUrl = URL.createObjectURL(blob)
        href = objectUrl
      }
    } catch { href = dataUrl }
    if (href) {
      const a = document.createElement('a')
      a.href = href
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
    }
    if (objectUrl) setTimeout(() => { try { URL.revokeObjectURL(objectUrl) } catch { /* noop */ } }, 1000)
  }
  emit('save', { blob, dataUrl, filename: name })
}

async function copyToClipboard(): Promise<boolean> {
  if (copyTimer) clearTimeout(copyTimer)
  const canvas = getExportCanvas()
  const blob = canvas ? await canvasToBlob(canvas) : null
  let ok = false
  if (blob) {
    if (props.services?.copyBlob) {
      try { ok = Boolean(await props.services.copyBlob(blob)) } catch { ok = false }
    } else {
      try {
        const clip = typeof navigator !== 'undefined' ? navigator.clipboard : undefined
        if (typeof ClipboardItem !== 'undefined' && clip && typeof clip.write === 'function') {
          await clip.write([new ClipboardItem({ 'image/png': blob })])
          ok = true
        }
      } catch { ok = false }
    }
  }
  copyState.value = ok ? 'copied' : 'failed'
  copyTimer = setTimeout(() => { copyState.value = 'idle' }, 1800)
  emit('copy', ok)
  return ok
}

onMounted(() => {
  redraw()
  void nextTick(redraw)
})
onBeforeUnmount(() => { if (copyTimer) clearTimeout(copyTimer) })

defineExpose({
  loadImage, getExportCanvas, saveAs, copyToClipboard, undo, redo, canUndo, canRedo,
  clearShapes, getShapes, setShapes
})
</script>

<template>
  <div ref="rootRef" class="g-screenshot-annotator" :class="{ 'g-screenshot-annotator--fill': fill }" tabindex="0" data-testid="shot-annotator" @keydown="inter.onKeyDown">
    <ScreenshotToolbar
      v-if="toolbar"
      :tool="tool"
      :options-tool="effectiveTool"
      :style-options="effectiveStyleOptions"
      :can-undo="canUndo"
      :can-redo="canRedo"
      :watermark-open="watermarkOpen"
      :snap-enabled="snapEnabled"
      :view-mode="viewMode"
      :view-zoom="viewZoom"
      :copy-state="copyState"
      :shape-count="shapes.length"
      @select-tool="inter.selectTool"
      @patch-style="patchStyle"
      @undo="undo"
      @redo="redo"
      @clear="clearShapes"
      @toggle-watermark="watermarkOpen = !watermarkOpen"
      @open-image="openFileDialog"
      @save-as="saveAs()"
      @copy="copyToClipboard"
      @zoom-step="zoomStep"
      @center-view="centerView"
      @toggle-snap="snapEnabled = !snapEnabled"
      @update-view="updateView"
    />
    <ScreenshotWatermarkPanel v-if="watermarkOpen" :model-value="wmState" @patch="patchWatermark" />

    <div class="g-screenshot-annotator__viewport" :class="{ 'g-screenshot-annotator__viewport--rulers': hasBase }" data-testid="shot-viewport">
      <template v-if="hasBase">
        <div class="g-screenshot-annotator__ruler-corner" data-testid="shot-ruler-corner"></div>
        <ScreenshotRuler class="g-screenshot-annotator__ruler-cell--h" orientation="horizontal" :length="layout.wsW" :scale="scale" :origin="layout.originX" :image-size="imgWidth" :pointer="pointer ? pointer.x : null" :marker="activeGuide && activeGuide.axis === 'x' ? activeGuidePos : null" @pointerdown="onRulerPointerDown($event, 'y')" />
        <ScreenshotRuler class="g-screenshot-annotator__ruler-cell--v" orientation="vertical" :length="layout.wsH" :scale="scale" :origin="layout.originY" :image-size="imgHeight" :pointer="pointer ? pointer.y : null" :marker="activeGuide && activeGuide.axis === 'y' ? activeGuidePos : null" @pointerdown="onRulerPointerDown($event, 'x')" />
      </template>

      <div
        ref="workspaceRef"
        class="g-screenshot-annotator__workspace"
        data-testid="shot-workspace"
        @scroll="viewport.onWorkspaceScroll"
        @wheel="onCanvasWheel"
        @dragover.prevent
        @drop.prevent="onDrop"
      >
        <div v-if="!hasBase" class="g-screenshot-annotator__empty" data-testid="shot-empty">
          <DdImage :size="32" />
          <span>{{ t('ui.screenshotAnnotator.actions.emptyImage') }}</span>
        </div>
        <div v-show="hasBase" class="g-screenshot-annotator__inner">
          <div ref="stageRef" class="g-screenshot-annotator__stage">
            <canvas
              ref="displayCanvas"
              class="g-screenshot-annotator__canvas"
              :width="imgWidth || 1"
              :height="imgHeight || 1"
              :style="canvasStyle"
              data-testid="shot-canvas"
              @pointerdown="inter.onPointerDown($event, rootRef)"
              @pointermove="onCanvasPointerMove"
              @pointerleave="clearPointer"
              @pointerup="inter.onPointerUp"
              @pointercancel="inter.onPointerUp"
              @click="inter.onClick"
              @dblclick="inter.onDblClick"
            ></canvas>
            <div v-if="inter.editing.value" class="g-screenshot-annotator__text-layer" :style="inter.editorPosition.value">
              <ScreenshotTextEditor
                :model-value="inter.editing.value.text"
                :font-size="inter.editing.value.fontSize"
                :color="inter.editing.value.color"
                @confirm="inter.confirmText"
                @cancel="inter.editing.value = null"
              />
            </div>
            <div v-if="inter.editingCounter.value" class="g-screenshot-annotator__text-layer" :style="inter.counterEditorPosition.value">
              <ScreenshotCounterEditor
                :value="inter.editingCounter.value.value"
                @confirm="inter.confirmCounter"
                @cancel="inter.editingCounter.value = null"
              />
            </div>

            <ScreenshotStageOverlays
              :guides="guideLines"
              :active-guide="activeGuide"
              :active-guide-pos="activeGuidePos"
              :snap-lines="snapLines"
              :scale="scale"
              :img-width="imgWidth"
              :img-height="imgHeight"
              :interactive="tool === 'select'"
              :view-x="-layout.originX"
              :view-y="-layout.originY"
              :view-w="layout.wsW"
              :view-h="layout.wsH"
              @guide-pointer-down="onGuidePointerDown"
              @guide-dbl-click="onGuideDblClick"
            />
          </div>
        </div>
      </div>

      <ScreenshotMinimap
        v-if="hasBase"
        :width="imgWidth"
        :height="imgHeight"
        :base-canvas="baseCanvas"
        :shapes="shapes"
        :viewport="viewportRect"
        @navigate="onMinimapNavigate"
      />
    </div>

    <input ref="fileInput" type="file" accept="image/*" class="g-screenshot-annotator__file-input" data-testid="shot-file-input" @change="onFileChange" />
  </div>
</template>

<style scoped src="./GScreenshotAnnotator.styles.css"></style>
<style scoped src="./screenshot/screenshotChrome.styles.css"></style>
