<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>Ctrl+F 打开查找，Hex 输入 DE AD BE EF，预期 1 / 2。</li>
      <li>第一处从偏移 6 跨行到 9；下一处在 20–23，前后导航会循环。</li>
      <li>输入 DE A 或 ZZ 查看错误；清空输入取消匹配。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.find({ mode: 'hex', pattern: 'DE AD BE EF' })">用 find() 查魔数</button>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :bytes-per-line="8" :show-inspector="false" :show-minimap="false" class="h-[320px]" />
    <p>使用场景：找帧头，不受行边界影响。本地搜索最多返回 10000 个匹配；大文件应接入 searchProvider。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const sample = new Uint8Array(32)
sample.set([0xde, 0xad, 0xbe, 0xef], 6)
sample.set([0xde, 0xad, 0xbe, 0xef], 20)
const bytes = ref(sample)
</script>
