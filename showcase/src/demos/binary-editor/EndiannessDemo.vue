<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>保持光标在偏移 0 的 12，观察 UInt16：LE 为 13330。</li>
      <li>切换 BE：UInt16 为 4660，Hex 仍然是 12 34。</li>
      <li>选中第二个字节后，解析从偏移 1 重新开始，不按原字段自动对齐。</li>
    </ol>
    <GBinaryEditor v-model="bytes" readonly :show-minimap="false" class="h-[440px]" />
    <p>使用场景：网络协议通常用大端，文件字段可能用小端。改变字节序只改变解读，不写入数据。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new Uint8Array([0x12, 0x34, 0x56, 0x78, 0, 0, 0, 0]))
</script>
