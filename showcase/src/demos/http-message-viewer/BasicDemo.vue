<template>
  <div class="demo-http-basic">
    <GHttpMessageViewer
      :request="request"
      :response="response"
      :request-meta="{ method: 'POST', url: '/api/users', protocol: 'HTTP/1.1' }"
      :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
      :send-targets="sendTargets"
      @send-to="onSendTo"
      @export="onExport"
    />
    <p v-if="lastAction" class="demo-action">{{ lastAction }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui'

const request = {
  content: 'POST /api/users HTTP/1.1\r\nHost: api.example.com\r\nContent-Type: application/json\r\n\r\n{"name": "张三", "age": 28, "tags": ["admin", "vip"]}'
}
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: 58\r\n\r\n{"code": 0, "message": "success", "data": {"id": 1024, "created": true}}'
}

const sendTargets = [
  { id: 'decoder', label: '发送到编解码器' },
  { id: 'comparer-left', label: '发送到比较（左侧）' },
  { id: 'comparer-right', label: '发送到比较（右侧）' }
]

const lastAction = ref('')
function onSendTo(target: string, payload: { kind: string }) {
  lastAction.value = `send-to: ${target}（${payload.kind}，${payload.kind === 'request' ? '请求' : '响应'}）`
}
function onExport(format: string, payload: { kind: string }) {
  lastAction.value = `export: ${format}（${payload.kind}）`
}
</script>

<style scoped>
.demo-http-basic {
  height: 420px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-http-basic > :first-child {
  flex: 1;
  min-height: 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}
.demo-action {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}
</style>
