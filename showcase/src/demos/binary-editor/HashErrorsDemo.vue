<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>默认模拟失败；打开校验和并计算，500ms 内可见加载态，然后出现宿主错误。</li>
      <li>取消失败，保留 SHA-256，再计算，得到真实演示哈希。</li>
      <li>选 MD5 再计算，明确提示需要 Rust 实现，而非给出假哈希。</li>
    </ol>
    <label class="flex items-center gap-2"><input v-model="fail" type="checkbox" />模拟宿主不可用（下一次请求生效）</label>
    <GBinaryEditor v-model="bytes" readonly :hash-provider="hashProvider" :show-minimap="false" class="h-[460px]" />
    <p>使用场景：后端超时、服务不可用或算法不支持。错误由回调抛出并展示；用户可以修复宿主后重新计算。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinaryHashRequest } from '../../../../src/components/ui/display'

const fail = ref(true)
const bytes = ref(new TextEncoder().encode('HASH-RETRY-DEMO'))

async function hashProvider(request: BinaryHashRequest): Promise<string> {
  const shouldFail = fail.value
  await new Promise((resolve) => setTimeout(resolve, 500))
  if (shouldFail) throw new Error('模拟宿主不可用：取消失败后重新计算')
  if (request.algorithm === 'MD5') throw new Error('Web Crypto 不支持 MD5，请转发 Rust 宿主执行')
  const digest = await crypto.subtle.digest(request.algorithm, new Uint8Array(request.bytes).buffer)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
</script>
