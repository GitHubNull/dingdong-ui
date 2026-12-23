<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      <label class="inline-flex items-center gap-1.5">
        追加低价值头 extraNoiseHeaders（逗号分隔）
        <input
          v-model="extraHeadersText"
          class="w-44 rounded border border-gray-300 px-2 py-1 text-xs"
          data-testid="demo-extra-noise"
          placeholder="如 X-Trace-App"
        />
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1.5">
        <input v-model="overrideNoise" type="checkbox" class="accent-blue-600" />
        用 defaultNoiseHeaders 覆盖内置清单
      </label>
    </div>
    <div class="h-[420px] overflow-hidden rounded-lg border border-gray-200">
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
      示例报文内置了 Connection、Sec-Fetch-* 等低价值头，初始即开启隐藏：点击视图顶部「隐藏低价值头」按钮旁的计数可查看「已隐藏 N 条」。Host、Content-Type、Cookie、Date 等关键头永远不会被隐藏。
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
  'Connection: keep-alive',
  'Sec-Fetch-Site: cross-site',
  'Sec-Fetch-Mode: cors',
  'X-Trace-App: order-service',
  'Cookie: sid=abc123',
  'Date: Wed, 23 Dec 2026 14:00:00 GMT',
  '',
  '{"code":0,"data":{"items":[{"id":1,"name":"示例商品"}],"total":1}}'
].join('\r\n')

const extraHeadersText = ref('')
const overrideNoise = ref(false)
const prettyResponse = ref({ content: RAW_RESPONSE, contentType: 'application/json' })

const headerViewOptions = computed<HttpHeaderViewOptions>(() => {
  const extras = extraHeadersText.value.split(',').map(s => s.trim()).filter(Boolean)
  return {
    hideNoiseHeaders: true,
    extraNoiseHeaders: extras,
    defaultNoiseHeaders: overrideNoise.value ? ['x-trace-app', 'connection'] : undefined
  }
})
</script>
