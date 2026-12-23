<template>
  <div class="flex flex-col gap-2">
    <div class="h-[430px] overflow-hidden rounded-lg border border-gray-200" data-testid="demo-shotscopes-box">
      <GHttpMessageViewer
        :request="request"
        :response="response"
        layout="horizontal"
        view="pretty"
        response-view="pretty"
        :request-meta="{ method: 'POST', url: '/api/v1/orders/batch-audit', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
      />
    </div>
    <div class="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs leading-6 text-gray-600">
      <p class="m-0 mb-1 font-semibold text-gray-800">
        统一截图入口：报文上方工具条（标签行 / 布局条）最右侧的相机按钮
        <code class="text-[11px]">data-testid="screenshot-menu-btn"</code>
        ，展开与其他工具条菜单一致的竖向下拉菜单，6 个范围项均为「左侧范围图标 + 短文案」（data-testid 形如
        <code class="text-[11px]">screenshot-scope-request</code>）：
      </p>
      <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <div v-for="item in SCOPES" :key="item.value" class="flex items-baseline justify-between gap-2 border-b border-gray-200/70 py-0.5">
          <span class="font-medium text-gray-700">{{ item.menuLabel }}</span>
          <code class="text-[11px] text-gray-500">{{ item.value }}</code>
        </div>
      </div>
      <p class="m-0 mt-2">
        选中任一范围即收起菜单，按 token 语法色、行号、书签与高亮把报文自绘到 Canvas（不走 DOM 截图、无需系统授权），并打开下一节的全屏标注弹窗。单面板（panels 非 both）时菜单只保留「当前可视区」与「完整长图」两项。
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const SCOPES = [
  { value: 'current', menuLabel: '当前可视区' },
  { value: 'request', menuLabel: '请求报文' },
  { value: 'response', menuLabel: '响应报文' },
  { value: 'horizontal', menuLabel: '左右拼接' },
  { value: 'vertical', menuLabel: '上下拼接' },
  { value: 'scroll', menuLabel: '完整长图' }
] as const

function buildLongResponse(): string {
  const items = Array.from({ length: 20 }, (_, i) => ({
    index: i + 1,
    orderNo: `ORD-20261223-${String(880100 + i)}`,
    payment: { currency: 'CNY', amount: (1280.5 + i * 317.25).toFixed(2), channel: ['alipay', 'wechat', 'stripe'][i % 3] },
    auditResult: i % 5 === 0 ? 'manual_review' : 'passed'
  }))
  const body = JSON.stringify({ code: 0, message: 'success', data: { total: items.length, items } }, null, 2)
  return [
    'HTTP/1.1 200 OK',
    'Content-Type: application/json; charset=utf-8',
    'X-Trace-Id: trace-7c41d90b2a',
    '',
    body
  ].join('\r\n')
}

const request = {
  contentType: 'application/json',
  content: 'POST /api/v1/orders/batch-audit HTTP/1.1\r\nHost: risk-api.example.com\r\nContent-Type: application/json\r\nAuthorization: Bearer sk_live_9f2c7a81e4b649d0\r\n\r\n' + JSON.stringify({ taskName: '批量稽核', batchId: 'BATCH-20261223-000184', filters: Array.from({ length: 8 }, (_, i) => ({ field: `field_${i}`, operator: 'eq', values: [`val_${1000 + i}`] })) }, null, 2)
}
const response = { content: buildLongResponse(), contentType: 'application/json' }
</script>
