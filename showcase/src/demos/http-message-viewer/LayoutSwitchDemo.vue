<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2 text-xs text-gray-700">
      <span class="font-medium text-gray-500">当前布局：</span>
      <button
        v-for="item in LAYOUTS"
        :key="item.value"
        type="button"
        class="rounded-md border px-2.5 py-1 transition-colors"
        :class="layout === item.value
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
        :data-testid="`demo-layout-${item.value}`"
        @click="layout = item.value"
      >
        {{ item.label }}
      </button>
      <span class="text-gray-500">与报文上方工具条右侧的布局切换菜单（图标 + 文案项）双向同步。</span>
    </div>
    <div class="h-[420px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        v-model:layout="layout"
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, protocol: 'HTTP/1.1' }"
        @update:layout="onLayoutChange"
      />
    </div>
    <p class="m-0 text-xs text-gray-500" data-testid="demo-layout-log">
      {{ log || '标签页布局下工具条合并进标签行右侧；切到分栏布局后会出现独立的布局切换条。' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { ViewerLayout } from '../../../../src/components/ui/display/httpUtils/httpViewerProps'

const layout = ref<ViewerLayout>('tabs')
const log = ref('')

const LAYOUTS: Array<{ value: ViewerLayout; label: string }> = [
  { value: 'tabs', label: '标签页 tabs' },
  { value: 'horizontal', label: '左右布局 horizontal' },
  { value: 'vertical', label: '上下布局 vertical' }
]

const request = { content: 'GET /api/orders?status=paid HTTP/1.1\r\nHost: api.example.com\r\nAccept: application/json\r\n\r\n' }
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ orders: Array.from({ length: 6 }, (_, i) => ({ id: i + 1, amount: (i + 1) * 99 })) })
}

function onLayoutChange(value: ViewerLayout) {
  log.value = `update:layout → ${value}`
}
</script>
