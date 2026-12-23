<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击偏移 0 的字节，按 → 两次，底部偏移应为 2。</li>
      <li>按 ↓ 移动到 10（每行 8 字节），Home 到 8，End 到 15。</li>
      <li>Ctrl+End 到 255，Ctrl+Home 回到 0；PageDown 跨 128 B。</li>
    </ol>
    <GBinaryEditor v-model="bytes" readonly :bytes-per-line="8" :show-inspector="false" :show-minimap="false" class="h-[320px]" />
    <p>使用场景：键盘逐字节审阅。需要先给网格焦点；上下方向受当前每行字节数影响。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(Uint8Array.from({ length: 256 }, (_, i) => i))
</script>
