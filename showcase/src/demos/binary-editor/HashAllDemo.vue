<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>打开工具条校验和，选 SHA-256、全部数据，再点计算。</li>
      <li>观察哈希文本与宿主收到的请求；SHA-1 也可运行。</li>
      <li>未传 hashProvider 的其他基础节没有校验和入口，不是假装可用。</li>
    </ol>
    <GBinaryEditor v-model="bytes" readonly :hash-provider="hashProvider" :show-minimap="false" class="h-[460px]" />
    <p role="status" class="break-all">宿主请求：{{ requestSummary || '尚未计算' }}</p>
    <p>使用场景：文件完整性核对。Web Crypto 只是演示桥接；真实项目将同一请求转给 Rust。哈希不是数字签名。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryHashRequest } from '../../../../src/components/ui/display'

const bytes = ref(new TextEncoder().encode('DINGDONG-BINARY-HASH'))
const requestSummary = ref('')

async function hashProvider(request: BinaryHashRequest): Promise<string> {
  requestSummary.value = `${request.algorithm} / ${request.scope} / ${request.range.start}..${request.range.end} / ${request.bytes.length} B`
  if (request.algorithm === 'MD5') throw new Error('MD5 请由 Rust 宿主实现，本节 Web Crypto 不支持')
  const digest = await crypto.subtle.digest(request.algorithm, new Uint8Array(request.bytes).buffer)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
</script>
