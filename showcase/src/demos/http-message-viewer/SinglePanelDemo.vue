<template>
  <div class="demo-http-single">
    <div class="demo-http-single__viewer">
      <GHttpMessageViewer
        panels="request"
        view="raw"
        :request="request"
        :editable="true"
        @update:request="onUpdate"
      />
    </div>
    <p class="demo-hint">单面板模式（panels="request"）：高并发配置等场景只需要请求编辑页。可编辑，Ctrl+Z 撤销 / Ctrl+Y 重做（最多 5 步）。</p>
    <p class="demo-hint">当前报文长度：{{ length }} 字符</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui'

const request = ref({
  content: 'POST /api/fuzz HTTP/1.1\r\nHost: target.example.com\r\nContent-Type: application/json\r\nX-Marker: §PAYLOAD§\r\n\r\n{"id": §1§, "name": "§test§"}'
})

const length = ref(request.value.content.length)

function onUpdate(payload: { content: string }) {
  request.value = payload
  length.value = payload.content.length
}
</script>

<style scoped>
.demo-http-single {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 380px;
}
.demo-http-single__viewer {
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
