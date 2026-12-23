<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="font-medium text-gray-500">制造历史：</span>
      <button type="button" class="rounded-md bg-blue-600 px-2.5 py-1.5 font-medium text-white hover:bg-blue-700" data-testid="shot-hist-add-rect" @click="addRect">
        添加一个方框
      </button>
      <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-hist-add-counter" @click="addCounter">
        添加一个序号
      </button>
      <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-hist-add-text" @click="addText">
        添加一条文字
      </button>
      <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50" data-testid="shot-hist-clear" @click="clearAll">
        clearShapes 清空
      </button>
      <span class="mx-1 h-4 w-px bg-gray-200"></span>
      <span class="font-medium text-gray-500">ref 驱动：</span>
      <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40" :disabled="!state.canUndo" data-testid="shot-hist-undo" @click="doUndo">
        undo()
      </button>
      <button type="button" class="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40" :disabled="!state.canRedo" data-testid="shot-hist-redo" @click="doRedo">
        redo()
      </button>
      <span class="ml-auto text-gray-500" data-testid="shot-hist-state">canUndo = {{ state.canUndo }} ｜ canRedo = {{ state.canRedo }} ｜ 当前 {{ count }} 个对象</span>
    </div>

    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      filename="history-demo.png"
      class="h-[520px] w-full"
      data-testid="shot-hist-annotator"
      @ready="syncState"
    />

    <p class="m-0 text-xs leading-5 text-gray-500">
      工具条上的撤销/重做按钮与本页 ref 按钮同源，都受 <code>canUndo</code> / <code>canRedo</code> 控制：无可退历史时自动置灰。
      快捷键 <code>Ctrl</code>/<code>Cmd</code>+<code>Z</code> 撤销、<code>Ctrl</code>+<code>Shift</code>+<code>Z</code> 或 <code>Ctrl</code>+<code>Y</code> 重做；
      也可以在画布上直接绘制后用键盘体验。提示：选中对象后在选项栏连续拖线宽滑块，600ms 内的调整只会产生一步历史。
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotShape } from '../../../../src/components/ui/display'
import { createDashboardSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  getShapes: () => ScreenshotShape[]
  setShapes: (shapes: ScreenshotShape[]) => void
  clearShapes: () => void
  undo: () => void
  redo: () => void
  canUndo: { value: boolean }
  canRedo: { value: boolean }
}

const imageSource = ref<HTMLCanvasElement | null>(null)
const annotatorRef = ref<AnnotatorExpose | null>(null)
const state = reactive({ canUndo: false, canRedo: false, count: 0 })
const seq = ref(0)

const count = computed(() => state.count)

function syncState() {
  const ref = annotatorRef.value
  if (!ref) return
  state.canUndo = ref.canUndo.value
  state.canRedo = ref.canRedo.value
  state.count = ref.getShapes().length
}

function commit(next: ScreenshotShape[]) {
  annotatorRef.value?.setShapes(next)
  syncState()
}

function addRect() {
  seq.value += 1
  const list = annotatorRef.value?.getShapes() ?? []
  list.push({
    id: `hist-rect-${seq.value}`,
    type: 'rect',
    x: 280 + (seq.value % 6) * 60,
    y: 140 + (seq.value % 4) * 60,
    w: 180,
    h: 90,
    color: '#ef4444',
    lineWidth: 3
  })
  commit(list)
}

function addCounter() {
  seq.value += 1
  const list = annotatorRef.value?.getShapes() ?? []
  const max = list.reduce((m, s) => (s.type === 'counter' ? Math.max(m, s.value) : m), 0)
  list.push({
    id: `hist-counter-${seq.value}`,
    type: 'counter',
    x: 320 + (max % 8) * 70,
    y: 420,
    value: max + 1,
    radius: 14,
    color: '#ffffff',
    bgColor: '#2563eb'
  })
  commit(list)
}

function addText() {
  seq.value += 1
  const list = annotatorRef.value?.getShapes() ?? []
  list.push({
    id: `hist-text-${seq.value}`,
    type: 'text',
    x: 700,
    y: 160 + (seq.value % 5) * 44,
    text: `第 ${seq.value} 步操作记录`,
    fontSize: 20,
    color: '#1d4ed8',
    bold: true,
    align: 'left',
    bgColor: ''
  })
  commit(list)
}

function clearAll() {
  annotatorRef.value?.clearShapes()
  syncState()
}

function doUndo() {
  annotatorRef.value?.undo()
  syncState()
}

function doRedo() {
  annotatorRef.value?.redo()
  syncState()
}

onMounted(() => {
  imageSource.value = createDashboardSampleCanvas()
  syncState()
})
</script>
