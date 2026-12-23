<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-host-hide-toolbar">
        <input v-model="hideToolbar" type="checkbox" class="accent-blue-600" />
        hideToolbar（隐藏全部工具条与截图入口）
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-host-extra">
        <input v-model="withExtraViews" type="checkbox" class="accent-blue-600" />
        extraViewsByKind（按侧追加自定义视图页签）
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-host-request-view">
        <input v-model="pinRequestHex" type="checkbox" class="accent-blue-600" />
        requestView="hex"（按侧锁定请求默认视图）
      </label>
      <span class="text-gray-500">右键报文区：当前为 contextMenu="custom"，宿主菜单事件见下方日志。</span>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        ref="viewerRef"
        :request="request"
        :response="response"
        :request-meta="{ method: 'POST', url: '/api/users', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
        :hide-toolbar="hideToolbar"
        :context-menu="'custom'"
        :extra-views-by-kind="withExtraViews ? extraViewsByKind : undefined"
        :request-view="pinRequestHex ? 'hex' : undefined"
        :send-targets-by-kind="sendTargetsByKind"
        @context-menu="onContextMenu"
        @send-to="onSendTo"
      >
        <template #banner-request>
          <div class="demo-banner" data-testid="demo-banner-request">banner-request 插槽：此请求来自重放队列 #42</div>
        </template>
        <template #banner-response>
          <div class="demo-banner" data-testid="demo-banner-response">banner-response 插槽：响应耗时 186 ms</div>
        </template>
      </GHttpMessageViewer>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs hover:bg-gray-50"
        data-testid="demo-host-state-request"
        @click="readState('request')"
      >
        getPanelState('request')
      </button>
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs hover:bg-gray-50"
        data-testid="demo-host-state-response"
        @click="readState('response')"
      >
        getPanelState('response')
      </button>
      <span class="text-xs text-gray-500">读取面板内部显示状态（视图 / 行号 / 软换行 / 换行符 / 字号），适合宿主持久化阅读偏好。</span>
    </div>
    <p class="m-0 text-xs text-gray-500" data-testid="demo-host-log">
      {{ log || 'banner-request / banner-response 插槽渲染在对应面板视图行下方；sendTargetsByKind 让请求与响应面板拥有不同的「发送到」目标。' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { HttpMessageKind } from '../../../../src/components/ui/display/httpUtils/httpTypes'
import type { HttpViewerState } from '../../../../src/components/ui/display/composables/useHttpViewerState'

interface HttpViewerExpose {
  getPanelState?: (kind: HttpMessageKind) => HttpViewerState | undefined
}

const hideToolbar = ref(false)
const withExtraViews = ref(false)
const pinRequestHex = ref(false)
const log = ref('')
const viewerRef = ref<HttpViewerExpose | null>(null)

const request = {
  content: 'POST /api/users HTTP/1.1\r\nHost: api.example.com\r\nContent-Type: application/json\r\n\r\n{"name": "张三", "age": 28}'
}
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"code": 0, "data": {"id": 1024}}'
}

const extraViewsByKind = {
  request: [{ id: 'pipeline', label: '流水线结果', view: 'raw' as const }],
  response: [{ id: 'decoded', label: '解码预览', view: 'raw' as const }]
}

const sendTargetsByKind = {
  request: [{ id: 'decoder', label: '请求 → 编解码器' }],
  response: [
    { id: 'decoder', label: '响应 → 编解码器' },
    { id: 'comparer-right', label: '响应 → 比较（右侧）' }
  ]
}

function onContextMenu(payload: { x: number; y: number; kind: string }) {
  log.value = `context-menu：kind=${payload.kind}，坐标 (${Math.round(payload.x)}, ${Math.round(payload.y)}) — 宿主可在此弹出自定义菜单（contextMenu="none" 则完全禁用右键菜单）。`
}
function onSendTo(target: string, payload: { kind: string }) {
  log.value = `send-to：target=${target}，kind=${payload.kind}（sendTargetsByKind 按侧覆盖缺省目标）。`
}
function readState(kind: HttpMessageKind) {
  const state = viewerRef.value?.getPanelState?.(kind)
  log.value = state
    ? `getPanelState('${kind}') → view=${state.view}（手动切换=${state.viewOverridden}），行号=${state.showLineNumbers}，软换行=${state.wordWrap}，换行符=${state.showWhitespace}，字号=${state.fontSize}px。`
    : `getPanelState('${kind}') → 未取到面板状态（面板尚未挂载？）。`
}
</script>

<style scoped>
.demo-banner {
  margin: 0;
  padding: 6px 10px;
  font-size: 12px;
  color: rgb(var(--c-blue-700, 29 78 216));
  background: rgb(var(--c-blue-50, 239 246 255));
  border-bottom: 1px solid rgb(var(--c-blue-100, 219 234 254));
}
</style>
