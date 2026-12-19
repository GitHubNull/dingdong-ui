<template>
  <div class="demo-http-layout">
    <div class="demo-layout-switch">
      <button
        v-for="l in layouts"
        :key="l.value"
        type="button"
        :class="{ active: layout === l.value }"
        @click="layout = l.value"
      >
        {{ l.label }}
      </button>
    </div>
    <div class="demo-http-layout__viewer">
      <GHttpMessageViewer
        v-model:layout="layout"
        v-model:split="split"
        v-model:tab-order="tabOrder"
        :request="request"
        :response="response"
        :request-meta="{ method: 'GET', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, protocol: 'HTTP/1.1' }"
      />
    </div>
    <p class="demo-hint">分栏占比：{{ split }}%；标签顺序：{{ tabOrder.join(' → ') }}（可拖拽标签换位）</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui'

const layout = ref<'tabs' | 'horizontal' | 'vertical'>('horizontal')
const split = ref(50)
const tabOrder = ref<Array<'request' | 'response'>>(['request', 'response'])

const layouts = [
  { value: 'tabs' as const, label: '标签页' },
  { value: 'horizontal' as const, label: '左右布局' },
  { value: 'vertical' as const, label: '上下布局' }
]

const request = { content: 'GET /api/orders?status=paid HTTP/1.1\r\nHost: api.example.com\r\nAccept: application/json\r\n\r\n' }
const response = {
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify({ orders: Array.from({ length: 8 }, (_, i) => ({ id: i + 1, amount: (i + 1) * 99, paid: i % 2 === 0 })) }, null, 0)
}
</script>

<style scoped>
.demo-http-layout {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 460px;
}
.demo-layout-switch {
  display: flex;
  gap: 4px;
}
.demo-layout-switch button {
  padding: 4px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #fff;
  font-size: 13px;
  cursor: pointer;
}
.demo-layout-switch button.active {
  border-color: #3b82f6;
  color: #2563eb;
  background: #eff6ff;
}
.demo-http-layout__viewer {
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
