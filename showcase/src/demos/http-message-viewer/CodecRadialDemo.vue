<template>
  <div class="flex flex-col gap-2">
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :request="request"
        :response="response"
        :request-meta="{ method: 'POST', url: '/api/login', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      在报文区用鼠标选中一段文本（如密码的 Base64、URL 编码的 token、<code>&amp;lt;token&amp;gt;</code>），<b>松开右键</b>弹出环形菜单：「编码 · …」与「解码 · …」下各含 Base64 / URL / HTML 实体 / Unicode / Hex 五项；未选中任何文本时菜单项为禁用态。
    </p>
  </div>
</template>

<script setup lang="ts">
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const request = {
  content: 'POST /api/login HTTP/1.1\r\nHost: auth.example.com\r\nContent-Type: application/x-www-form-urlencoded\r\n\r\nusername=admin&password=aGVsbG8gd29ybGQ%3D&token=%3Ctoken%3E'
}
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ code: 0, data: { token: 'eyJhbGciOiJIUzI1NiJ9.payload.signature', redirect: '%2Fdashboard%3Ftab%3Dsecurity' } })
}
</script>
