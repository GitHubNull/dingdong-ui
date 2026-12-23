<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex items-center gap-1.5">
        dateFormat
        <input
          v-model="dateFormat"
          class="w-52 rounded border border-gray-300 px-2 py-1 font-mono text-xs"
          data-testid="demo-date-format"
        />
      </label>
      <span class="text-gray-500">仅作用于 Pretty 非编辑视图的 Header 行显示，raw / hex 视图与报文数据始终是原始 GMT 文本。</span>
    </div>
    <div class="h-[400px] overflow-hidden rounded-lg border border-gray-200">
      <GHttpMessageViewer
        :response="prettyResponse"
        panels="response"
        view="pretty"
        response-view="pretty"
        :editable="false"
        :header-view-options="headerViewOptions"
      />
    </div>
    <p class="m-0 text-xs text-gray-500">
      已按 headerViewOptions.localizeDates 初始开启时间本地化：Date、Last-Modified、Expires 等头按本地时区显示；Retry-After 这类纯秒数头不会转换。切换视图内「时间本地化」开关即可对比原始 GMT 文本，格式输入框实时生效。
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GHttpMessageViewer } from '../../../../src/components/ui/display'
import type { HttpHeaderViewOptions } from '../../../../src/components/ui/display/httpUtils/httpTypes'

const RAW_RESPONSE = [
  'HTTP/1.1 200 OK',
  'Content-Type: application/json',
  'Date: Wed, 23 Dec 2026 14:00:00 GMT',
  'Last-Modified: Tue, 22 Dec 2026 09:30:15 GMT',
  'Expires: Fri, 01 Jan 2027 00:00:00 GMT',
  'Retry-After: 120',
  '',
  '{"code":0,"data":{"items":[{"id":1,"name":"示例商品"}],"total":1}}'
].join('\r\n')

const dateFormat = ref('YYYY-MM-DD HH:mm:ss.SSSS')
const prettyResponse = ref({ content: RAW_RESPONSE, contentType: 'application/json' })

const headerViewOptions = computed<HttpHeaderViewOptions>(() => ({
  localizeDates: true,
  dateFormat: dateFormat.value || 'YYYY-MM-DD HH:mm:ss.SSSS'
}))
</script>
