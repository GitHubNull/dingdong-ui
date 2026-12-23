<template>
  <div class="flex flex-col gap-2">
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        v-model:request="request"
        v-model:response="response"
        layout="horizontal"
        :editable-request="true"
        :editable-response="false"
        :max-undo-steps="maxUndoSteps"
        :request-meta="{ method: 'POST', url: '/api/users', protocol: 'HTTP/1.1' }"
        :response-meta="{ status: 200, statusText: 'OK', protocol: 'HTTP/1.1' }"
      />
    </div>
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <button
        type="button"
        class="rounded-md border border-gray-300 bg-white px-2.5 py-1 hover:bg-gray-50"
        data-testid="demo-edit-reset"
        @click="reset"
      >
        还原示例报文
      </button>
      <label class="inline-flex items-center gap-1.5" data-testid="demo-edit-max-undo">
        撤销深度（maxUndoSteps）
        <select v-model.number="maxUndoSteps" class="rounded border border-gray-300 px-1.5 py-1 text-xs">
          <option :value="3">3</option>
          <option :value="5">5（默认）</option>
          <option :value="10">10</option>
        </select>
      </label>
      <span class="text-gray-500" data-testid="demo-edit-count">已收到 update:request × {{ updateCount }}</span>
      <span class="text-gray-500">请求面板可编辑（editableRequest），响应面板只读（editableResponse 覆盖默认 editable=true）。</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const INITIAL = 'POST /api/users HTTP/1.1\r\nHost: api.example.com\r\nContent-Type: application/json\r\n\r\n{"name": "张三", "age": 28}'

const request = ref<{ content: string }>({ content: INITIAL })
const response = ref<{ content: string }>({
  content: 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{"code": 0, "data": {"id": 1024}}'
})
const updateCount = ref(0)
const maxUndoSteps = ref(5)

watch(request, () => { updateCount.value += 1 }, { deep: true })

function reset() {
  request.value = { content: INITIAL }
}
</script>
