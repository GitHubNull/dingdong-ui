<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <span class="font-medium text-gray-500">激活标签（v-model:activeTab）：</span>
      <button
        v-for="kind in ORDER_BASE"
        :key="kind"
        type="button"
        class="rounded-md border px-2.5 py-1 transition-colors"
        :class="activeTab === kind
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
        :data-testid="`demo-activetab-${kind}`"
        @click="activeTab = kind"
      >
        {{ kind === 'request' ? '请求' : '响应' }}
      </button>
      <label class="inline-flex cursor-pointer items-center gap-1.5" data-testid="demo-keepalive">
        <input v-model="keepAlive" type="checkbox" class="accent-blue-600" />
        keepAlive（切换标签时保留两侧滚动位置与视图选项）
      </label>
    </div>
    <div class="h-[420px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        v-model:active-tab="activeTab"
        v-model:tab-order="tabOrder"
        layout="tabs"
        :keep-alive="keepAlive"
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, protocol: 'HTTP/1.1' }"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      标签顺序：{{ tabOrder.join(' → ') }}。按住标签拖拽可换位（emit update:tabOrder）；聚焦标签后按键盘 ← / → 也可移动；点击标签或回车切换激活面板。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { HttpMessageKind } from '../../../../src/components/ui/display/httpUtils/httpTypes'

const ORDER_BASE: HttpMessageKind[] = ['request', 'response']
const activeTab = ref<HttpMessageKind>('request')
const tabOrder = ref<HttpMessageKind[]>(['request', 'response'])
const keepAlive = ref(false)

const request = { content: 'GET /api/orders HTTP/1.1\r\nHost: api.example.com\r\nAccept: application/json\r\n\r\n' }
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ total: 3, items: [{ id: 1 }, { id: 2 }, { id: 3 }] })
}
</script>
