<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点「选择载荷」，打开校验和，选 SHA-256 / 选区，再计算。</li>
      <li>宿主请求应为 selection / 4..11 / 8 B；切全部后重新算并比较。</li>
      <li>换选区或修改字节，结果失效清空；需要再次计算，旧请求不能覆盖新状态。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(4, 11)">选择载荷 4–11</button>
    <GBinaryEditor ref="editor" v-model="bytes" :hash-provider="hashProvider" :show-minimap="false" class="h-[460px]" />
    <p role="status" class="break-all">最近宿主请求：{{ requestSummary || '尚未计算' }}</p>
    <p>使用场景：只校验载荷，不含帧头。算法计算由宿主完成，但准备大选区字节仍可能占用前端内存。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryHashRequest } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(new TextEncoder().encode('HEADPAYLOAD!TAIL!'))
const requestSummary = ref('')

async function hashProvider(request: BinaryHashRequest): Promise<string> {
  requestSummary.value = `${request.algorithm} / ${request.scope} / ${request.range.start}..${request.range.end} / ${request.bytes.length} B`
  if (request.algorithm === 'MD5') throw new Error('请在 Rust 宿主中实现 MD5')
  const digest = await crypto.subtle.digest(request.algorithm, new Uint8Array(request.bytes).buffer)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
</script>
