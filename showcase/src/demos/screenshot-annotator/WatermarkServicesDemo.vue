<template>
  <div class="flex flex-col gap-3">
    <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <!-- 左侧：水印与宿主服务配置 -->
      <div class="flex flex-col gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs text-gray-700 xl:col-span-3">
        <div>
          <p class="mb-2 font-semibold text-gray-800">水印配置（v-model:watermark）</p>
          <div class="flex flex-wrap gap-1.5 pb-2">
            <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-blue-50" @click="applyPreset('secret')">内部机密</button>
            <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-blue-50" @click="applyPreset('user')">工号署名</button>
            <button type="button" class="rounded border border-gray-300 bg-white px-2 py-1 hover:bg-blue-50" @click="watermark.enabled = false">关闭</button>
          </div>
          <label class="flex items-center justify-between py-1">
            <span>启用水印 enabled</span>
            <input v-model="watermark.enabled" type="checkbox" class="h-4 w-4 accent-blue-600" data-testid="shot-wm-enabled" />
          </label>
          <label class="block py-1">
            <span class="mb-1 block">文字 text</span>
            <input v-model="watermark.text" type="text" class="w-full rounded border border-gray-300 bg-white px-2 py-1.5" data-testid="shot-wm-text" />
          </label>
          <div class="grid grid-cols-2 gap-2 py-1">
            <label class="block">
              <span class="mb-1 block">字号 fontSize</span>
              <input v-model.number="watermark.fontSize" type="number" min="10" max="72" class="w-full rounded border border-gray-300 bg-white px-2 py-1" />
            </label>
            <label class="block">
              <span class="mb-1 block">颜色 color</span>
              <input v-model="watermark.color" type="color" class="h-8 w-full cursor-pointer rounded border border-gray-300 bg-white p-0.5" />
            </label>
          </div>
          <label class="block py-1">
            <span class="mb-1 flex justify-between"><span>不透明度 opacity</span><code>{{ watermark.opacity?.toFixed(2) }}</code></span>
            <input v-model.number="watermark.opacity" type="range" min="0.04" max="0.8" step="0.02" class="w-full accent-blue-600" />
          </label>
          <label class="block py-1">
            <span class="mb-1 flex justify-between"><span>旋转角度 angle</span><code>{{ watermark.angle }}°</code></span>
            <input v-model.number="watermark.angle" type="range" min="-60" max="60" step="5" class="w-full accent-blue-600" />
          </label>
          <div class="grid grid-cols-2 gap-2 py-1">
            <label class="block">
              <span class="mb-1 block">横向间距 gapX</span>
              <input v-model.number="watermark.gapX" type="number" min="60" max="500" step="10" class="w-full rounded border border-gray-300 bg-white px-2 py-1" />
            </label>
            <label class="block">
              <span class="mb-1 block">纵向间距 gapY</span>
              <input v-model.number="watermark.gapY" type="number" min="40" max="400" step="10" class="w-full rounded border border-gray-300 bg-white px-2 py-1" />
            </label>
          </div>
        </div>

        <div class="border-t border-gray-200 pt-3">
          <p class="mb-2 font-semibold text-gray-800">宿主服务接管 services 与导出倍率</p>
          <label class="flex items-start gap-2 py-1">
            <input v-model="useCustomServices" type="checkbox" class="mt-0.5 accent-blue-600" data-testid="shot-services-toggle" />
            <span>启用自定义 <code>services</code>（关闭后传 <code>null</code>，走浏览器默认下载与系统剪贴板）</span>
          </label>
          <label class="flex items-center gap-2 py-1 pl-5">
            <input v-model="autoDownload" type="checkbox" class="accent-blue-600" :disabled="!useCustomServices" />
            <span>接管 saveBlob 时同时下载文件</span>
          </label>
          <label class="flex items-center justify-between py-2">
            <span>导出像素倍率 pixelRatio</span>
            <select v-model.number="pixelRatio" class="rounded border border-gray-300 bg-white px-2 py-1">
              <option :value="1">1x（原尺寸）</option>
              <option :value="2">2x（高清）</option>
            </select>
          </label>
          <button
            v-if="lastBlob"
            type="button"
            class="mt-1 w-full rounded-md border border-blue-300 bg-blue-50 px-2 py-1.5 text-blue-700 hover:bg-blue-100"
            @click="downloadLastBlob"
          >
            手动下载最近一次捕获的 PNG
          </button>
        </div>
      </div>

      <!-- 右侧：标注器 -->
      <div class="flex flex-col gap-2 xl:col-span-9">
        <GScreenshotAnnotator
          v-model:watermark="watermark"
          :image="imageCanvas"
          :services="activeServices"
          :pixel-ratio="pixelRatio"
          filename="watermark-report.png"
          class="h-[600px] w-full"
          data-testid="shot-wm-annotator"
          @save="onSave"
          @copy="onCopy"
          @ready="onReady"
          @error="(msg) => pushLog('error', msg)"
        />
        <div class="rounded-lg border border-gray-200 bg-white p-3 text-xs">
          <div class="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold text-gray-800">事件与宿主回调记录</span>
            <span class="text-gray-500">
              saveBlob 接管次数：<b data-testid="shot-save-count">{{ serviceStats.saves }}</b> ｜
              copyBlob 接管次数：<b data-testid="shot-copy-count">{{ serviceStats.copies }}</b>
            </span>
          </div>
          <p v-if="notice" class="mb-2 rounded bg-blue-50 px-2.5 py-1.5 font-medium text-blue-700" data-testid="shot-wm-notice">{{ notice }}</p>
          <ul class="m-0 max-h-28 list-none space-y-0.5 overflow-auto p-0 font-mono text-[11px] text-gray-600">
            <li v-for="(entry, idx) in logs" :key="idx">[{{ entry.time }}] {{ entry.text }}</li>
            <li v-if="logs.length === 0" class="text-gray-400">暂无事件；可点击标注器工具栏右侧的「另存为」或「复制」按钮测试 services 接管。</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { GScreenshotAnnotator } from '../../../../src/components/ui/display'
import type { ScreenshotSavePayload, ScreenshotServices, ScreenshotWatermark } from '../../../../src/components/ui/display'
import { createHttpSampleCanvas } from './sampleImages'

const imageCanvas = ref<HTMLCanvasElement | null>(null)
const pixelRatio = ref(1)
const useCustomServices = ref(true)
const autoDownload = ref(false)
const watermark = ref<ScreenshotWatermark>({
  enabled: true,
  text: '机密 · 仅限内部评审 · sec_ops_042',
  color: '#64748b',
  fontSize: 22,
  opacity: 0.14,
  angle: -30,
  gapX: 230,
  gapY: 140
})

const notice = ref('')
const lastBlob = ref<{ blob: Blob; filename: string } | null>(null)
const serviceStats = reactive({ saves: 0, copies: 0 })
const logs = ref<Array<{ time: string; text: string }>>([])

function nowTime(): string {
  return new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function pushLog(type: string, message: string) {
  logs.value.unshift({ time: nowTime(), text: `${type}: ${message}` })
  if (logs.value.length > 20) logs.value.length = 20
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const customServices: ScreenshotServices = {
  saveBlob(blob, filename) {
    serviceStats.saves += 1
    lastBlob.value = { blob, filename }
    if (autoDownload.value) downloadBlob(blob, filename)
    notice.value = `宿主 saveBlob(blob, "${filename}") 已接管（${(blob.size / 1024).toFixed(1)} KB）。在 Tauri 桌面端可在此替换为原生保存对话框 + fs 写入。`
    pushLog('services.saveBlob', `${filename} (${(blob.size / 1024).toFixed(1)} KB)`)
  },
  async copyBlob(blob) {
    serviceStats.copies += 1
    let realCopied = false
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        realCopied = true
      }
    } catch { /* 剪贴板权限受限时由宿主兜底 */ }
    notice.value = `宿主 copyBlob(blob) 已接管（${(blob.size / 1024).toFixed(1)} KB，系统剪贴板写入${realCopied ? '成功' : '受限/跳过'}），组件收到返回值 true 并显示复制成功态。`
    pushLog('services.copyBlob', `返回 true，size=${blob.size}`)
    return true
  }
}

const activeServices = computed<ScreenshotServices | null>(() => (useCustomServices.value ? customServices : null))

function onSave(payload: ScreenshotSavePayload) {
  pushLog('save 事件', `filename=${payload.filename}, blob=${payload.blob ? `${(payload.blob.size / 1024).toFixed(1)}KB` : 'null'}`)
}

function onCopy(success: boolean) {
  pushLog('copy 事件', `success=${success}`)
}

function onReady(size: { width: number; height: number }) {
  pushLog('ready 事件', `底图尺寸 ${size.width} × ${size.height}`)
}

function applyPreset(preset: 'secret' | 'user') {
  if (preset === 'secret') {
    watermark.value = { ...watermark.value, enabled: true, text: '内部机密 · 严禁外传', color: '#dc2626', opacity: 0.18, angle: -30 }
  } else {
    watermark.value = { ...watermark.value, enabled: true, text: '安全部 · 林安全（工号 042）· 2026-12-23', color: '#475569', opacity: 0.2, angle: -20, gapX: 340, gapY: 150 }
  }
}

function downloadLastBlob() {
  if (lastBlob.value) downloadBlob(lastBlob.value.blob, lastBlob.value.filename)
}

onMounted(() => {
  imageCanvas.value = createHttpSampleCanvas()
})
</script>
