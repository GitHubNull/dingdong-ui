<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2 text-xs text-gray-700">
      <span class="font-medium text-gray-500">分栏布局：</span>
      <button
        v-for="item in LAYOUT_OPTIONS"
        :key="item.value"
        type="button"
        class="rounded-md border px-2.5 py-1 transition-colors"
        :class="layout === item.value
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
        @click="layout = item.value"
      >
        {{ item.label }}
      </button>
      <span class="mx-2 h-4 w-px bg-gray-200"></span>
      <label class="inline-flex cursor-pointer items-center gap-1.5">
        <input v-model="withWatermark" type="checkbox" class="accent-blue-600" /> 为截图附加默认水印（screenshotWatermark）
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5">
        <input v-model="builtinScreenshot" type="checkbox" class="accent-blue-600" /> 内置截图接管（builtinScreenshot）
      </label>
    </div>

    <div class="flex flex-wrap items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs">
      <button
        type="button"
        class="rounded-md bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        :disabled="capturing"
        data-testid="demo-shot-capture-vertical"
        @click="captureLongImage"
      >
        {{ capturing ? '正在渲染长图…' : '无弹窗 captureScreenshot("vertical", "full") 截取长图' }}
      </button>
      <span class="text-gray-600">↓ 或直接调用暴露方法打开标注弹窗：</span>
      <button
        v-for="item in SCOPE_OPTIONS"
        :key="item.value"
        type="button"
        class="rounded-md border border-blue-300 bg-white px-2 py-1 text-blue-700 hover:bg-blue-50"
        :data-testid="`demo-shot-open-${item.value}`"
        @click="openByApi(item.value)"
      >
        {{ item.shortLabel }}
      </button>
    </div>

    <div class="h-[440px] overflow-hidden rounded-lg border border-gray-200" data-testid="demo-shot-viewer-box">
      <GHttpMessageViewer
        ref="viewerRef"
        :request="request"
        :response="response"
        :request-meta="{ method: 'POST', url: '/api/v1/orders/batch-audit', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
        :layout="layout"
        view="pretty"
        response-view="pretty"
        screenshot-filename="order-batch-report"
        :builtin-screenshot="builtinScreenshot"
        :screenshot-watermark="watermarkConfig"
        :screenshot-services="demoServices"
        @screenshot-copied="onScreenshotCopied"
        @export="onExport"
      />
    </div>

    <div class="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <div class="flex flex-col gap-2 rounded-lg border border-gray-200 p-3 lg:col-span-1">
        <p class="m-0 text-xs font-semibold text-gray-800">captureScreenshot 无弹窗预览</p>
        <template v-if="captureResult">
          <p class="m-0 text-xs text-gray-600" data-testid="demo-shot-dimensions">
            尺寸：<b>{{ captureResult.width }} × {{ captureResult.height }} px</b>（宽高比 1:{{ (captureResult.height / Math.max(1, captureResult.width)).toFixed(1) }}）<br />
            PNG 体积约 {{ captureResult.sizeKb }} KB，作用域 <code>{{ captureResult.scope }}</code>
          </p>
          <div class="max-h-44 overflow-auto rounded border border-gray-200 bg-gray-100 p-1">
            <img :src="captureResult.dataUrl" alt="截取的长图预览" class="w-full object-contain" />
          </div>
          <p class="m-0 text-[11px] text-gray-500">提示：长图实际高度远超上方报文面板高度，可在标注器中平铺查看完整内容。</p>
        </template>
        <p v-else class="m-0 text-xs text-gray-500">点击上方蓝色按钮后，此处展示返回的 PNG dataURL 尺寸与缩略预览（不弹出标注窗口）。</p>
      </div>

      <div class="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs leading-6 text-gray-600 lg:col-span-2">
        <p class="mb-1 font-semibold text-gray-800">统一截图入口与 6 种范围（点击报文上方工具条右侧相机图标 <code>data-testid="screenshot-menu-btn"</code>，在竖向下拉菜单 <code>[data-testid="screenshot-menu"]</code> 内选择 6 个 <code>screenshot-scope-&lt;scope&gt;</code> 菜单项，每项为图标 + 文案）：</p>
        <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <div v-for="item in SCOPE_OPTIONS" :key="item.value" class="flex items-baseline justify-between gap-2 border-b border-gray-200/70 py-0.5">
            <span class="font-medium text-gray-700">{{ item.menuLabel }}</span>
            <code class="text-[11px] text-gray-500">{{ item.value }}</code>
          </div>
        </div>
        <ul class="mt-2 list-disc space-y-0.5 pl-4">
          <li>任一图标按钮或上方 <code>openScreenshot(scope)</code> 按钮都会在<b>全屏 GModal</b> 内打开 <b>GScreenshotAnnotator</b> 并渲染对应报文画布（含已做的选区高亮与书签标记）。</li>
          <li>标注器内可用全部标注工具（方框/圆框/箭头/画笔/打码/涂黑/文字/序号/橡皮擦/放大镜/选择平移）、水印配置面板、另存为 PNG 与复制到剪贴板；宿主可通过 <code>screenshotServices</code> 接管保存/复制（本示例已接管并显示下方事件提示）。</li>
          <li>工具条「导出」菜单中的 PNG 项（完整/可视区 PNG、复制完整/可视区）在 <code>builtinScreenshot=true</code> 时同样走内置标注或复制流程；设为 false 后只触发 <code>export</code> 事件（下方状态栏会显示最近一次事件）。</li>
        </ul>
        <p v-if="notice" class="mb-0 mt-2 rounded bg-white px-2 py-1 font-medium text-blue-700" data-testid="demo-shot-notice">{{ notice }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { ScreenshotServices, ScreenshotWatermark } from '../../../../src/components/ui/display'

type ScreenshotScope = 'current' | 'request' | 'response' | 'horizontal' | 'vertical' | 'scroll'

interface HttpViewerExpose {
  openScreenshot?: (scope?: ScreenshotScope, mode?: 'full' | 'visible') => void
  captureScreenshot?: (scope?: ScreenshotScope, mode?: 'full' | 'visible') => Promise<string>
}

const LAYOUT_OPTIONS = [
  { value: 'horizontal', label: '左右分栏 horizontal' },
  { value: 'vertical', label: '上下分栏 vertical' },
  { value: 'tabs', label: '标签页 tabs' }
] as const

const SCOPE_OPTIONS: Array<{ value: ScreenshotScope; label: string; shortLabel: string; menuLabel: string }> = [
  { value: 'current', label: '当前报文可视区截图标注', shortLabel: '当前报文', menuLabel: '当前可视区' },
  { value: 'request', label: '请求报文截图标注', shortLabel: '仅请求', menuLabel: '请求报文' },
  { value: 'response', label: '响应报文截图标注', shortLabel: '仅响应', menuLabel: '响应报文' },
  { value: 'horizontal', label: '左右拼接截图标注', shortLabel: '左右拼接', menuLabel: '左右拼接' },
  { value: 'vertical', label: '上下拼接截图标注', shortLabel: '上下拼接', menuLabel: '上下拼接' },
  { value: 'scroll', label: '完整长图拼接截图标注', shortLabel: '完整长图', menuLabel: '完整长图' }
]

function buildLongRequest(): string {
  const filters = Array.from({ length: 12 }, (_, i) => ({
    field: ['tenantId', 'channelCode', 'riskLevel', 'region', 'paymentMethod', 'statusGroup'][i % 6],
    operator: i % 3 === 0 ? 'in' : 'eq',
    values: [`val_${1000 + i * 7}`, `val_${2000 + i * 13}`]
  }))
  const body = JSON.stringify({
    taskName: '2026年第四季度跨境订单合规批量稽核',
    batchId: 'BATCH-20261223-000184',
    callbackUrl: 'https://risk.example.com/webhooks/audit-callback',
    asyncMode: true,
    includeEvidenceSnapshot: true,
    operator: { id: 'sec_ops_042', name: '林安全', department: '安全合规中心' },
    filters
  }, null, 2)
  return [
    'POST /api/v1/orders/batch-audit?dryRun=false HTTP/1.1',
    'Host: risk-api.example.com',
    'Content-Type: application/json; charset=utf-8',
    'Authorization: Bearer sk_live_9f2c7a81e4b649d0',
    'X-Client-Version: 3.8.2',
    '',
    body
  ].join('\r\n')
}

function buildLongResponse(): string {
  const items = Array.from({ length: 20 }, (_, i) => ({
    index: i + 1,
    orderNo: `ORD-20261223-${String(880100 + i)}`,
    buyer: { memberId: `M${92000 + i}`, tier: i % 4 === 0 ? 'VIP' : 'NORMAL', region: ['华东', '华南', '北美', '东南亚'][i % 4] },
    payment: { currency: 'CNY', amount: (1280.5 + i * 317.25).toFixed(2), channel: ['alipay', 'wechat', 'stripe'][i % 3] },
    riskScore: 12 + ((i * 17) % 85),
    auditResult: i % 5 === 0 ? 'manual_review' : 'passed',
    hitRules: i % 5 === 0 ? ['HIGH_FREQUENCY_IP', 'CROSS_REGION_CARD'] : [],
    auditedAt: `2026-12-23T14:${String(10 + (i % 40)).padStart(2, '0')}:08.125Z`
  }))
  const body = JSON.stringify({ code: 0, message: 'success', data: { total: items.length, items } }, null, 2)
  return [
    'HTTP/1.1 200 OK',
    'Content-Type: application/json; charset=utf-8',
    'X-Trace-Id: trace-7c41d90b2a',
    'Server-Timing: total;dur=186.4',
    '',
    body
  ].join('\r\n')
}

const request = { content: buildLongRequest(), contentType: 'application/json' }
const response = { content: buildLongResponse(), contentType: 'application/json' }

const layout = ref<'horizontal' | 'vertical' | 'tabs'>('horizontal')
const withWatermark = ref(false)
const builtinScreenshot = ref(true)
const capturing = ref(false)
const notice = ref('')

const viewerRef = ref<HttpViewerExpose | null>(null)

const watermarkConfig = computed<ScreenshotWatermark | undefined>(() =>
  withWatermark.value
    ? { enabled: true, text: 'dingdong-ui 安全测试 · 内部资料', fontSize: 24, opacity: 0.16, angle: -30 }
    : undefined
)

const demoServices: ScreenshotServices = {
  saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    notice.value = `screenshotServices.saveBlob 已接管保存：${filename}（${(blob.size / 1024).toFixed(1)} KB），已触发浏览器下载。`
  },
  async copyBlob(blob) {
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      }
    } catch { /* 宿主环境可能限制剪贴板权限，仍返回接管成功 */ }
    notice.value = `screenshotServices.copyBlob 已接管复制（${(blob.size / 1024).toFixed(1)} KB）；非 HTTPS/无权限环境下由宿主自行处理剪贴板。`
    return true
  }
}

const captureResult = ref<{ dataUrl: string; width: number; height: number; sizeKb: string; scope: string } | null>(null)

async function captureLongImage() {
  if (!viewerRef.value?.captureScreenshot || capturing.value) return
  capturing.value = true
  notice.value = ''
  try {
    const dataUrl = await viewerRef.value.captureScreenshot('vertical', 'full')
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
      scope: 'vertical'
    }
  } catch (err) {
    notice.value = `长图截取失败：${err instanceof Error ? err.message : String(err)}`
  } finally {
    capturing.value = false
  }
}

function openByApi(scope: ScreenshotScope) {
  viewerRef.value?.openScreenshot?.(scope, 'full')
}

function onScreenshotCopied(success: boolean) {
  notice.value = success ? '事件 screenshot-copied：截图已复制到剪贴板。' : '事件 screenshot-copied：剪贴板复制失败（浏览器权限限制）。'
}

function onExport(format: string, payload: { kind: string }) {
  notice.value = `事件 export：format=${format}，kind=${payload.kind}（builtinScreenshot=${builtinScreenshot.value}）。`
}
</script>
