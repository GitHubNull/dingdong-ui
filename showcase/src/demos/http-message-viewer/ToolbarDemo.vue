<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-toolbar-hide-send">
        <input v-model="hideSendTargets" type="checkbox" class="accent-blue-600" />
        传显式空数组 sendTargets=[]（隐藏「发送到」）
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-toolbar-no-download">
        <input v-model="noDownload" type="checkbox" class="accent-blue-600" />
        exportDownload=false（复制/下载不再内置兜底）
      </label>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', url: '/api/orders', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
        :send-targets="hideSendTargets ? [] : undefined"
        :export-download="!noDownload"
        @send-to="onSendTo"
        @export="onExport"
      />
    </div>
    <p class="m-0 text-xs text-gray-500" data-testid="demo-toolbar-log">
      {{ log || '点击工具条「发送到 / 导出」菜单项，此处显示 send-to 与 export 事件负载。' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const hideSendTargets = ref(false)
const noDownload = ref(false)
const log = ref('')

const request = {
  content: 'GET /api/orders?status=paid HTTP/1.1\r\nHost: api.example.com\r\nAccept: application/json\r\n\r\n'
}
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ total: 2, orders: [{ id: 1, amount: 99 }, { id: 2, amount: 198 }] })
}

function onSendTo(target: string, payload: { kind: string; content: string }) {
  log.value = `send-to：target=${target}，kind=${payload.kind}，content 长度 ${payload.content.length}`
}
function onExport(format: string, payload: { kind: string; content: string }) {
  log.value = `export：format=${format}，kind=${payload.kind}（exportDownload=${(!noDownload.value)}）`
}
</script>
