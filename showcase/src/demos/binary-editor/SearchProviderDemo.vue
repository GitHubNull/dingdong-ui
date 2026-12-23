<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>Ctrl+F，Text 输入 MARK，等待模拟宿主 300ms，命中偏移 4、24。</li>
      <li>切区分大小写或修改查询，观察新请求；搜索 missing 得到零结果。</li>
      <li>勾选失败，再改变查询：组件清空结果，宿主反馈区给出错误；取消后改变查询重试。</li>
    </ol>
    <label class="flex items-center gap-2"><input v-model="fail" type="checkbox" />下一次搜索模拟失败</label>
    <GBinaryEditor v-model="bytes" readonly :search-provider="searchProvider" :show-inspector="false" :show-minimap="false" class="h-[340px]" />
    <p role="status" class="break-all">{{ hostStatus }}</p>
    <p class="break-all">最近查询：{{ querySummary || '尚未搜索' }}</p>
    <p>使用场景：Rust 搜索后只回传范围。本节固定模拟响应不扫描文件；真实宿主需同步当前文档，结果 offset 为绝对字节偏移。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'
import type { BinarySearchMatch, BinarySearchQuery } from '../../../../src/components/ui/display'

const sample = new Uint8Array(40)
sample.set(new TextEncoder().encode('MARK'), 4)
sample.set(new TextEncoder().encode('MARK'), 24)
const bytes = ref(sample)
const fail = ref(false)
const hostStatus = ref('等待查询')
const querySummary = ref('')
let requestId = 0

async function searchProvider(query: BinarySearchQuery): Promise<BinarySearchMatch[]> {
  const id = ++requestId
  const shouldFail = fail.value
  hostStatus.value = '模拟宿主正在搜索'
  querySummary.value = JSON.stringify(query)
  await new Promise((resolve) => setTimeout(resolve, 300))
  if (shouldFail) {
    if (id === requestId) hostStatus.value = '宿主搜索失败：取消失败后改变查询重试'
    throw new Error('模拟搜索失败')
  }
  const matches = query.mode === 'text' && (query.caseSensitive ? query.pattern === 'MARK' : query.pattern.toUpperCase() === 'MARK')
    ? [{ offset: 4, length: 4 }, { offset: 24, length: 4 }]
    : []
  if (id === requestId) hostStatus.value = `宿主返回 ${matches.length} 处匹配`
  return matches
}
</script>
