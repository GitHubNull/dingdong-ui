<template>
  <div class="flex flex-col gap-2">
    <label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-gray-700" data-testid="demo-wheelzoom-toggle">
      <input v-model="wheelZoom" type="checkbox" class="accent-blue-600" />
      启用 Ctrl+滚轮缩放字号（wheelZoom）
    </label>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        layout="horizontal"
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, protocol: 'HTTP/1.1' }"
        :wheel-zoom="wheelZoom"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      开启时：按住 Ctrl 在任一面板报文区滚动滚轮，字号在 12 / 13 / 14 / 16 / 18px 档位间跳变（默认 13px），双面板各自独立；与工具条「字体设置」弹窗的字号同源同步。关闭后不再拦截滚轮，恢复浏览器默认行为。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const wheelZoom = ref(true)

const request = {
  content: 'GET /api/products/1 HTTP/1.1\r\nHost: api.example.com\r\nAccept: application/json\r\n\r\n'
}
const response = {
  content:
    'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' +
    JSON.stringify({ id: 1, name: '机械键盘', price: 399, stock: 42, tags: ['外设', '热销'] })
}
</script>
