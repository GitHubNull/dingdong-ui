<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击 Hex 的 4D：偏移为 0，ASCII 同位置是 M。</li>
      <li>点击 ASCII 的 Z：Hex 同位置为 5A，底部显示 90 和 01011010。</li>
      <li>观察 00 与 FF 的点号显示；它们仍是原始字节，不是英文句点。</li>
    </ol>
    <GBinaryEditor v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>使用场景：只核对文件签名或帧头。RO 表示只读；Size 表示总字节数，偏移从 0 开始。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x48, 0x65, 0x6c, 0x6c, 0x6f, 0x20, 0x30, 0x31, 0xde, 0xad, 0xbe, 0xef, 0x00, 0xff]))
</script>
