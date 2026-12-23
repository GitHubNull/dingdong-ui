<template>
  <div class="flex flex-col gap-3">
    <p class="m-0 text-xs leading-5 text-gray-500">
      下面是一个没有内置工具条的标注器：宿主用自定义页头接管工具调度，同时通过 <code>services</code> 接管另存与复制链路（例如对接 Tauri 原生保存对话框）。
      标注器的画布、标尺、小地图等编辑能力与带工具条模式完全一致。
    </p>

    <div class="overflow-hidden rounded-lg border border-gray-200">
      <!-- 宿主自定义工具栏 -->
      <div class="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2 text-xs">
        <span class="font-semibold text-gray-700">宿主工具栏：</span>
        <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" data-testid="shot-host-stamp" @click="addCustomStamp">插入预设批注</button>
        <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" @click="hostRef?.undo()">撤销</button>
        <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" @click="hostRef?.redo()">重做</button>
        <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-gray-100" @click="hostRef?.clearShapes()">清空</button>
        <label class="ml-2 inline-flex items-center gap-1 text-gray-700">
          <input v-model="watermark.enabled" type="checkbox" class="accent-blue-600" data-testid="shot-host-wm-enabled" /> 外部水印
        </label>
        <input v-model="watermark.text" class="w-40 rounded border border-gray-300 px-2 py-1" placeholder="水印文字" data-testid="shot-host-wm-text" />
        <button
          type="button"
          class="rounded border px-2 py-1"
          :class="useCustomServices ? 'border-blue-300 bg-blue-50 text-blue-700' : 'border-gray-300 bg-white hover:bg-gray-100'"
          data-testid="shot-host-services-toggle"
          @click="useCustomServices = !useCustomServices"
        >
          services 接管 {{ useCustomServices ? '开' : '关' }}
        </button>
        <button type="button" class="ml-auto rounded bg-blue-600 px-2.5 py-1 text-white hover:bg-blue-700" @click="hostRef?.saveAs('host-export.png')">导出 PNG</button>
        <button type="button" class="rounded border border-green-300 bg-green-50 px-2.5 py-1 text-green-700 hover:bg-green-100" @click="copyViaHost">复制</button>
      </div>

      <GScreenshotAnnotator
        ref="hostRef"
        v-model:watermark="watermark"
        :image="customCanvas"
        :toolbar="false"
        :services="activeServices"
        class="h-[460px] w-full"
        data-testid="shot-host-annotator"
        @save="onSave"
        @copy="onCopy"
        @error="onError"
      />
    </div>

    <div class="rounded-lg border border-gray-200 bg-white p-3 text-xs">
      <div class="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span class="font-semibold text-gray-800">接管统计与事件记录</span>
        <span class="text-gray-500">
          saveBlob 接管 <b data-testid="shot-host-save-count">{{ stats.saves }}</b> 次 ｜ copyBlob 接管 <b data-testid="shot-host-copy-count">{{ stats.copies }}</b> 次
        </span>
      </div>
      <p v-if="notice" class="mb-2 rounded bg-blue-50 px-2.5 py-1.5 font-medium text-blue-700" data-testid="shot-host-notice">{{ notice }}</p>
      <ul class="m-0 max-h-24 list-none space-y-0.5 overflow-auto p-0 font-mono text-[11px] text-gray-600">
        <li v-for="(entry, idx) in logs" :key="idx">[{{ entry.time }}] {{ entry.text }}</li>
        <li v-if="logs.length === 0" class="text-gray-400">暂无事件；点上方「导出 PNG / 复制」测试 services 接管，事件照常派发。</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotSavePayload, ScreenshotServices, ScreenshotShape, ScreenshotWatermark } from '../../../../src/components/ui/display'
import { createDashboardSampleCanvas } from './sampleImages'

interface AnnotatorExpose {
  getShapes: () => ScreenshotShape[]
  setShapes: (shapes: ScreenshotShape[]) => void
  clearShapes: () => void
  undo: () => void
  redo: () => void
  saveAs: (filename?: string) => Promise<void>
  copyToClipboard: () => Promise<boolean>
}

const customCanvas = ref<HTMLCanvasElement | null>(null)
const hostRef = ref<AnnotatorExpose | null>(null)
const useCustomServices = ref(true)
const watermark = ref<ScreenshotWatermark>({ enabled: false, text: '宿主内部水印', color: '#64748b', fontSize: 22, opacity: 0.16, angle: -30 })
const notice = ref('')
const stats = reactive({ saves: 0, copies: 0 })
const logs = ref<Array<{ time: string; text: string }>>([])

function pushLog(text: string) {
  logs.value.unshift({ time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), text })
  if (logs.value.length > 20) logs.value.length = 20
}

const customServices: ScreenshotServices = {
  saveBlob(blob, filename) {
    stats.saves += 1
    notice.value = `宿主 saveBlob(blob, "${filename}") 被调用（${(blob.size / 1024).toFixed(1)} KB）。Tauri 桌面端可在此替换为原生保存对话框 + fs 写入；本页演示不真正下载。`
    pushLog(`services.saveBlob：${filename} (${(blob.size / 1024).toFixed(1)} KB)`)
  },
  async copyBlob(blob) {
    stats.copies += 1
    let realCopied = false
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        realCopied = true
      }
    } catch { /* 剪贴板权限受限时由宿主兜底 */ }
    pushLog(`services.copyBlob：返回 true（系统剪贴板写入${realCopied ? '成功' : '受限/跳过'}）`)
    return true
  }
}

const activeServices = computed<ScreenshotServices | null>(() => (useCustomServices.value ? customServices : null))

function onSave(payload: ScreenshotSavePayload) {
  pushLog(`@save 事件照常派发：filename=${payload.filename}`)
}

function onCopy(success: boolean) {
  pushLog(`@copy 事件照常派发：success=${success}`)
}

function onError(message: string) {
  pushLog(`@error：${message}`)
}

function addCustomStamp() {
  if (!hostRef.value) return
  const list = hostRef.value.getShapes()
  list.push({
    id: `stamp-${Date.now()}`,
    type: 'text',
    x: 420,
    y: 200 + (list.length % 5) * 34,
    text: `宿主按钮插入的批注 #${list.length + 1}`,
    fontSize: 20,
    color: '#2563eb',
    bold: true,
    align: 'left',
    bgColor: 'rgba(219, 234, 254, 0.85)'
  })
  hostRef.value.setShapes(list)
}

async function copyViaHost() {
  await hostRef.value?.copyToClipboard()
}

onMounted(() => {
  customCanvas.value = createDashboardSampleCanvas()
})
</script>
