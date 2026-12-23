<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="font-medium text-gray-500">导出设置：</span>
      <label class="inline-flex items-center gap-1.5 text-gray-700">
        文件名
        <input v-model="filename" type="text" class="w-44 rounded border border-gray-300 bg-white px-2 py-1" data-testid="shot-export-filename" />
      </label>
      <label class="inline-flex items-center gap-1.5 text-gray-700">
        像素倍率
        <select v-model.number="pixelRatio" class="rounded border border-gray-300 bg-white px-2 py-1" data-testid="shot-export-ratio">
          <option :value="1">1x（原尺寸）</option>
          <option :value="2">2x（高清）</option>
        </select>
      </label>
      <button type="button" class="rounded-md bg-blue-600 px-2.5 py-1.5 font-medium text-white hover:bg-blue-700" data-testid="shot-export-save" @click="doSave">
        ref.saveAs() 另存
      </button>
      <button type="button" class="rounded-md border border-green-300 bg-green-50 px-2.5 py-1.5 text-green-700 hover:bg-green-100" data-testid="shot-export-copy" @click="doCopy">
        ref.copyToClipboard() 复制
      </button>
      <button type="button" class="rounded-md border border-purple-300 bg-purple-50 px-2.5 py-1.5 text-purple-700 hover:bg-purple-100" data-testid="shot-export-canvas" @click="previewCanvas">
        ref.getExportCanvas() 预览
      </button>
      <span class="text-gray-500">工具条右侧的另存/复制按钮走同一管线，可复制徽标提示（约 1.8s 自动消失）。</span>
    </div>

    <GScreenshotAnnotator
      ref="annotatorRef"
      :image="imageSource"
      :pixel-ratio="pixelRatio"
      :filename="filename"
      class="h-[540px] w-full"
      data-testid="shot-export-annotator"
      @ready="onReady"
      @save="onSave"
      @copy="onCopy"
      @error="onError"
    />

    <div class="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600">
      <p class="m-0 mb-1 font-semibold text-gray-800">事件记录</p>
      <ul class="m-0 max-h-24 list-none space-y-0.5 overflow-auto p-0 font-mono text-[11px]">
        <li v-for="(entry, idx) in logs" :key="idx">[{{ entry.time }}] {{ entry.text }}</li>
        <li v-if="logs.length === 0" class="text-gray-400">暂无事件；点击上方按钮或工具条按钮触发 save / copy。</li>
      </ul>
    </div>

    <p class="m-0 text-xs leading-5 text-gray-500">
      试把文件名改成 <code>report-final</code>（不带扩展名）再另存：下载文件名会自动补成 <code>report-final.png</code>。
      复制需要 HTTPS 或 localhost 环境并授予剪贴板权限；失败时工具条图标变 ×、事件 <code>@copy</code> 收到 <code>false</code>，不影响后续操作。
      2x 倍率导出尺寸为 2720 × 1600（单边上限 16384px，超出自动压低倍率防内存溢出）。
    </p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotSavePayload, ScreenshotShape } from '../../../../src/components/ui/display'
import { createHttpSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  setShapes: (shapes: ScreenshotShape[]) => void
  saveAs: (filename?: string) => Promise<void>
  copyToClipboard: () => Promise<boolean>
  getExportCanvas: () => HTMLCanvasElement | null
}

const imageSource = ref<HTMLCanvasElement | null>(null)
const filename = ref('report-final')
const pixelRatio = ref(1)
const imgNatural = ref({ width: 1360, height: 800 })
const logs = ref<Array<{ time: string; text: string }>>([])
const annotatorRef = ref<AnnotatorExpose | null>(null)

function pushLog(text: string) {
  logs.value.unshift({ time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), text })
  if (logs.value.length > 20) logs.value.length = 20
}

async function doSave() {
  await annotatorRef.value?.saveAs()
}

async function doCopy() {
  await annotatorRef.value?.copyToClipboard()
}

function previewCanvas() {
  const canvas = annotatorRef.value?.getExportCanvas()
  if (!canvas) {
    pushLog('getExportCanvas() = null（无底图时返回 null）')
    return
  }
  const clamped = canvas.width < imgNatural.width * pixelRatio.value
  pushLog(
    `getExportCanvas()：${canvas.width} × ${canvas.height} px（pixelRatio=${pixelRatio.value}，底图 ${imgNatural.width} × ${imgNatural.height}${clamped ? '，已触发 16384 单边上限钳制' : '，未触发上限'}）`
  )
}

function onReady(size: { width: number; height: number }) {
  imgNatural.value = size
}

function onSave(payload: ScreenshotSavePayload) {
  pushLog(`@save：filename=${payload.filename}，blob=${payload.blob ? `${(payload.blob.size / 1024).toFixed(1)} KB` : 'null'}，dataUrl=${payload.dataUrl ? `${(payload.dataUrl.length / 1024).toFixed(0)} KB` : '空'}`)
}

function onCopy(success: boolean) {
  pushLog(`@copy：success=${success}（工具条同步显示「已复制 / 复制失败」非阻塞徽标）`)
}

function onError(message: string) {
  pushLog(`@error：${message}`)
}

onMounted(() => {
  imageSource.value = createHttpSampleCanvas()
  annotatorRef.value?.setShapes([
    { id: 'ex-rect', type: 'rect', x: 276, y: 352, w: 266, h: 28, color: '#ef4444', lineWidth: 3 },
    { id: 'ex-mosaic', type: 'mosaic', x: 380, y: 404, w: 200, h: 22, blockSize: 8 },
    {
      id: 'ex-text',
      type: 'text',
      x: 856,
      y: 620,
      text: '导出 PNG 会带上全部标注与当前水印',
      fontSize: 18,
      color: '#1d4ed8',
      bold: true,
      align: 'left',
      bgColor: ''
    }
  ])
})
</script>
