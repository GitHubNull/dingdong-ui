<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击右侧 ASCII 的 H，直接输入 Z。</li>
      <li>Hex 第一字节变成 5A，文本变成 Zello，光标前进一字节。</li>
      <li>按 Ctrl+Z 恢复 Hello；不要在 Hex 区输入 Z，那里只接受十六进制。</li>
    </ol>
    <GBinaryEditor v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>当前文本：{{ text }}。使用场景：固定宽度英文标识；这里只允许可打印 ASCII，不接受中文直接键入。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new TextEncoder().encode('Hello;STATUS=OK'))
const text = computed(() => new TextDecoder().decode(bytes.value))
</script>
