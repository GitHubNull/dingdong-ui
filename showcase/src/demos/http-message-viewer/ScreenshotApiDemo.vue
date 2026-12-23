<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-api-builtin">
        <input v-model="builtinScreenshot" type="checkbox" class="accent-blue-600" />
        builtinScreenshot（false 时导出菜单 4 个 PNG 项仅 emit export）
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-api-services">
        <input v-model="useServices" type="checkbox" class="accent-blue-600" />
        用 screenshotServices 接管另存 / 复制
      </label>
    </div>
    <div class="flex flex-wrap items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs">
      <button
        type="button"
        class="rounded-md bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        :disabled="capturing"
        data-testid="demo-api-capture-vertical"
        @click="captureLongImage"
      >
        {{ capturing ? '正在渲染长图…' : 'captureScreenshot("vertical", "full") 截取上下拼接长图' }}
      </button>
      <button
        type="button"
        class="rounded-md border border-blue-300 bg-white px-2 py-1 text-blue-700 hover:bg-blue-50"
        data-testid="demo-api-capture-current"
        @click="captureCurrent"
      >
        captureScreenshot("current") 只取可视区
      </button>
      <span v-if="notice" class="w-full font-medium text-blue-700" data-testid="demo-api-notice">{{ notice }}</span>
    </div>
    <div class="h-[380px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        ref="viewerRef"
        :request="request"
        :response="response"
        layout="horizontal"
        view="pretty"
        response-view="pretty"
        :builtin-screenshot="builtinScreenshot"
        :screenshot-services="useServices ? demoServices : undefined"
        @screenshot-copied="onScreenshotCopied"
        @export="onExport"
      />
    </div>
    <div v-if="captureResult" class="grid grid-cols-1 gap-2 rounded-lg border border-gray-200 p-3 text-xs text-gray-600 lg:grid-cols-3">
      <p class="m-0 lg:col-span-1" data-testid="demo-api-dimensions">
        尺寸：<b>{{ captureResult.width }} × {{ captureResult.height }} px</b>，scope=<code>{{ captureResult.scope }}</code><br />
        PNG 约 {{ captureResult.sizeKb }} KB，dataURL 直接返回、不弹窗。
      </p>
      <div class="max-h-44 overflow-auto rounded border border-gray-200 bg-gray-100 p-1 lg:col-span-2">
        <img :src="captureResult.dataUrl" alt="截图预览" class="w-full object-contain" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { ScreenshotServices } from '../../../../src/components/ui/display'

type ScreenshotScope = 'current' | 'request' | 'response' | 'horizontal' | 'vertical' | 'scroll'

interface HttpViewerExpose {
  captureScreenshot?: (scope?: ScreenshotScope, mode?: 'full' | 'visible') => Promise<string>
}

const request = {
  contentType: 'application/json',
  content: 'POST /api/v1/orders/batch-audit HTTP/1.1\r\nHost: risk-api.example.com\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ taskName: '批量稽核', batchId: 'BATCH-20261223-000184' }, null, 2)
}
const response = {
  contentType: 'application/json',
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ code: 0, data: { items: Array.from({ length: 16 }, (_, i) => ({ id: i + 1, orderNo: `ORD-8801${String(i).padStart(2, '0')}`, amount: (1280.5 + i * 100).toFixed(2), auditResult: i % 5 === 0 ? 'manual_review' : 'passed' })) } }, null, 2)
}

const viewerRef = ref<HttpViewerExpose | null>(null)
const builtinScreenshot = ref(true)
const useServices = ref(false)
const capturing = ref(false)
const notice = ref('')
const captureResult = ref<{ dataUrl: string; width: number; height: number; sizeKb: string; scope: string } | null>(null)

const demoServices: ScreenshotServices = {
  saveBlob(blob, filename) {
    notice.value = `screenshotServices.saveBlob 已接管另存：${filename}（${(blob.size / 1024).toFixed(1)} KB）。`
  },
  async copyBlob(blob) {
    notice.value = `screenshotServices.copyBlob 已接管复制（${(blob.size / 1024).toFixed(1)} KB），不再走浏览器剪贴板。`
    return true
  }
}

async function capture(scope: ScreenshotScope) {
  if (!viewerRef.value?.captureScreenshot || capturing.value) return
  capturing.value = true
  try {
    const dataUrl = await viewerRef.value.captureScreenshot(scope, 'full')
    const dims = await new Promise<{ width: number; height: number }>((resolve) => {
      const img = new Image()
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
      img.onerror = () => resolve({ width: 0, height: 0 })
      img.src = dataUrl
    })
    captureResult.value = {
      dataUrl,
      width: dims.width,
      height: dims.height,
      sizeKb: (Math.round((dataUrl.length * 3) / 4) / 1024).toFixed(1),
      scope
    }
  } finally {
    capturing.value = false
  }
}

function captureLongImage() {
  void capture('vertical')
}
function captureCurrent() {
  void capture('current')
}

function onScreenshotCopied(success: boolean) {
  notice.value = success ? 'screenshot-copied：截图已复制到剪贴板。' : 'screenshot-copied：复制失败。'
}
function onExport(format: string) {
  notice.value = `export：format=${format}（builtinScreenshot=${builtinScreenshot.value}，false 时宿主自行处理 PNG 渲染）。`
}
</script>
