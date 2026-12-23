<template>
  <div class="flex flex-col gap-2">
    <label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-gray-700" data-testid="demo-empty-custom">
      <input v-model="customText" type="checkbox" class="accent-blue-600" />
      用 emptyRequest / emptyResponse 自定义文案
    </label>
    <div class="h-[380px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :request="null"
        :response="null"
        :empty-request="customText ? { title: '尚未选择请求', hint: '从左侧历史记录或拦截列表中双击一条请求' } : undefined"
        :empty-response="customText ? { title: '该请求无响应', hint: '重新发送请求后此处自动展示响应报文' } : undefined"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      请求与响应均为空（null 或零长度内容）时，面板区域由 GEmpty 占满、不留白；标签行状态区显示「未选择请求」。emptyRequest / emptyResponse 可分别覆盖两侧空态标题与提示文案。
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'

const customText = ref(false)
</script>
