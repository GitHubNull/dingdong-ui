<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>Ctrl+G 输入 0x20 并跳转，光标到 32，字节为 20。</li>
      <li>分别试 $20、20h、32，结果相同；纯数字 20 则是十进制 20。</li>
      <li>输入 999 或 nope，浮层提示非法偏移，不改变光标。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(32)">goToOffset(32)</button>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[320px]" />
    <p>使用场景：从协议文档给出的绝对偏移定位。输入框拒绝越界，程序方法则夹紧到 0–63。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(Uint8Array.from({ length: 64 }, (_, i) => i))
</script>
