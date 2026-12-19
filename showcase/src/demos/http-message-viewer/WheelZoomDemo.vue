<template>
  <div class="demo-http-zoom">
    <label class="demo-zoom-toggle">
      <input v-model="wheelZoom" type="checkbox" />
      启用 Ctrl+滚轮缩放字号（wheelZoom）
    </label>
    <div class="demo-http-zoom__viewer">
      <GHttpMessageViewer
        layout="horizontal"
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, protocol: 'HTTP/1.1' }"
        :wheel-zoom="wheelZoom"
      />
    </div>
    <p class="demo-hint">
      默认开启（wheelZoom=true）：按住 Ctrl 在报文区滚动鼠标滚轮，在 12/13/14/16/18px 档位间缩放，与工具条字号菜单同步；双面板各自独立缩放。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui'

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

<style scoped>
.demo-http-zoom {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 420px;
}
.demo-zoom-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  cursor: pointer;
}
.demo-http-zoom__viewer {
  flex: 1;
  min-height: 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}
.demo-hint {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}
</style>
