<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>偏移 0：Binary=11111111，Char=0xFF，Int8=-1，UInt8=255。</li>
      <li>检查 16/32/64 位：Int 都是 -1，UInt 都是该位宽的最大值；点击值行可复制。</li>
      <li>点击「只剩一字节」：UInt8=1，多字节整数显示 —，不是自动补零。</li>
    </ol>
    <div class="flex flex-wrap gap-2">
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(0)">八个 FF</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(8)">只剩一字节</button>
    </div>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-minimap="false" class="h-[460px]" />
    <p>使用场景：排查有符号/无符号误读。UInt64 最大值为 18446744073709551615，显示为文本，不丢失整数精度。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(new Uint8Array([255, 255, 255, 255, 255, 255, 255, 255, 1]))
</script>
