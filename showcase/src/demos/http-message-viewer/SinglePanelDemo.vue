<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2 text-xs text-gray-700">
      <span class="font-medium text-gray-500">单面板：</span>
      <button
        v-for="item in PANEL_OPTIONS"
        :key="item.value"
        type="button"
        class="rounded-md border px-2.5 py-1 transition-colors"
        :class="panel === item.value
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
        :data-testid="`demo-panel-${item.value}`"
        @click="panel = item.value"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :panels="panel"
        view="raw"
        :request="request"
        :response="response"
        :editable="true"
        @update:request="onUpdate"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      panels="request|response" 只渲染单个面板并占满容器：标签头与布局切换入口全部隐藏，工具条内嵌在视图行右侧；截图菜单也只剩「当前可视区 / 完整长图」两项。当前报文长度：{{ length }} 字符。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { ViewerPanels } from '../../../../src/components/ui/display/httpUtils/httpViewerProps'

const PANEL_OPTIONS: Array<{ value: ViewerPanels; label: string }> = [
  { value: 'request', label: '仅请求 request' },
  { value: 'response', label: '仅响应 response' }
]

const panel = ref<ViewerPanels>('request')

const request = ref({
  content: 'POST /api/fuzz HTTP/1.1\r\nHost: target.example.com\r\nContent-Type: application/json\r\nX-Marker: §PAYLOAD§\r\n\r\n{"id": §1§, "name": "§test§"}'
})
const response = ref({
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"code": 0, "message": "success"}'
})

const length = ref(request.value.content.length)

function onUpdate(payload: { content: string }) {
  request.value = payload
  length.value = payload.content.length
}
</script>
