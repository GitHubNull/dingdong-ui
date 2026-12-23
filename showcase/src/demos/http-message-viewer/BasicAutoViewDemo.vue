<template>
  <div class="flex flex-col gap-2">
    <div class="h-[420px] overflow-hidden rounded-lg border border-gray-200" data-testid="demo-basic-viewer">
      <GHttpMessageViewer
        :request="request"
        :response="response"
        :request-meta="{ method: 'POST', url: '/api/users', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1', badges: ['gzip 已解码'] }"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      响应体为 JSON，自动进入「美化」视图（标签带「自动」角标）；请求无可识别内容类型，停留在「原始」视图。展开视图标签行可手动切换，手动切换即脱离自动嗅探。
    </p>
  </div>
</template>

<script setup lang="ts">
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const request = {
  content: 'POST /api/users HTTP/1.1\r\nHost: api.example.com\r\nContent-Type: application/json\r\n\r\n{"name": "张三", "age": 28, "tags": ["admin", "vip"]}'
}
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: 58\r\n\r\n{"code": 0, "message": "success", "data": {"id": 1024, "created": true}}'
}
</script>
