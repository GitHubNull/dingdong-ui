<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-ann-wm">
        <input v-model="withWatermark" type="checkbox" class="accent-blue-600" />
        为标注弹窗附加默认水印（screenshotWatermark）
      </label>
      <span class="text-gray-500">打开方式：工具条相机菜单任选范围，或下方按钮直接调用 openScreenshot。</span>
    </div>
    <div class="flex flex-wrap items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs">
      <button
        v-for="item in OPEN_SCOPES"
        :key="item.value"
        type="button"
        class="rounded-md border border-blue-300 bg-white px-2 py-1 text-blue-700 hover:bg-blue-50"
        :data-testid="`demo-ann-open-${item.value}`"
        @click="openByApi(item.value)"
      >
        {{ item.label }}
      </button>
      <span v-if="notice" class="w-full font-medium text-blue-700" data-testid="demo-ann-notice">{{ notice }}</span>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        ref="viewerRef"
        :request="request"
        :response="response"
        layout="horizontal"
        view="pretty"
        response-view="pretty"
        screenshot-filename="order-batch-report"
        :screenshot-watermark="watermarkConfig"
        @screenshot-copied="onScreenshotCopied"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      标注宿主为全屏 GModal（size="xlarge"，可最大化并跨关闭保持、可拖动、右下角缩放），内嵌 GScreenshotAnnotator fill 模式；画布渲染自带 token 语法色、行号、书签色条与选区高亮，超长报文分块绘制并把画布边长限制在 16384px 内等比缩放。另存文件名前缀为 screenshotFilename（自动补 -<code>&lt;scope&gt;</code>.png）。
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { ScreenshotWatermark } from '../../../../src/components/ui/display'

type ScreenshotScope = 'current' | 'request' | 'response' | 'horizontal' | 'vertical' | 'scroll'

interface HttpViewerExpose {
  openScreenshot?: (scope?: ScreenshotScope, mode?: 'full' | 'visible') => void
}

const OPEN_SCOPES: Array<{ value: ScreenshotScope; label: string }> = [
  { value: 'current', label: '当前可视区' },
  { value: 'request', label: '请求报文' },
  { value: 'response', label: '响应报文' },
  { value: 'horizontal', label: '左右拼接' },
  { value: 'vertical', label: '上下拼接' },
  { value: 'scroll', label: '完整长图' }
]

const request = {
  contentType: 'application/json',
  content: 'POST /api/v1/orders/batch-audit HTTP/1.1\r\nHost: risk-api.example.com\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ taskName: '批量稽核', batchId: 'BATCH-20261223-000184', filters: Array.from({ length: 6 }, (_, i) => ({ field: `field_${i}`, operator: 'eq' })) }, null, 2)
}
const response = {
  contentType: 'application/json',
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ code: 0, data: { items: Array.from({ length: 12 }, (_, i) => ({ id: i + 1, orderNo: `ORD-8801${String(i).padStart(2, '0')}`, amount: (1280.5 + i * 100).toFixed(2) })) } }, null, 2)
}

const viewerRef = ref<HttpViewerExpose | null>(null)
const withWatermark = ref(false)
const notice = ref('')

const watermarkConfig = computed<ScreenshotWatermark | undefined>(() =>
  withWatermark.value
    ? { enabled: true, text: 'dingdong-ui 安全测试 · 内部资料', fontSize: 24, opacity: 0.16, angle: -30 }
    : undefined
)

function openByApi(scope: ScreenshotScope) {
  viewerRef.value?.openScreenshot?.(scope, 'full')
}

function onScreenshotCopied(success: boolean) {
  notice.value = success ? 'screenshot-copied：截图已复制到剪贴板。' : 'screenshot-copied：剪贴板复制失败（浏览器权限限制）。'
}
</script>
