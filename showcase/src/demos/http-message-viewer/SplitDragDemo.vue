<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2 text-xs text-gray-700">
      <span class="font-medium text-gray-500">分栏占比 split：</span>
      <button
        v-for="preset in PRESETS"
        :key="preset"
        type="button"
        class="rounded-md border px-2.5 py-1 transition-colors"
        :class="split === preset
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
        :data-testid="`demo-split-${preset}`"
        @click="split = preset"
      >
        {{ preset }}%
      </button>
      <span class="text-gray-500" data-testid="demo-split-value">当前：{{ split }}%（也可直接拖拽中间分隔条）</span>
    </div>
    <div class="h-[430px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        v-model:split="split"
        layout="horizontal"
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, protocol: 'HTTP/1.1' }"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      左右 / 上下分栏布局共用 split 占比（v-model:split，0–100，默认 50），分隔条拖拽时两侧最小保留 15%。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const split = ref(50)
const PRESETS = [30, 50, 70] as const

const request = { content: 'GET /api/products/1 HTTP/1.1\r\nHost: api.example.com\r\nAccept: application/json\r\n\r\n' }
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ id: 1, name: '机械键盘', price: 399, stock: 42 })
}
</script>
