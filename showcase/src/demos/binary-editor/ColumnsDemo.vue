<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点 8：17 B 分为三行；点 16：分为两行。</li>
      <li>检查最后一行唯一字节 51 与 ASCII Q，位置应与首列对齐。</li>
      <li>切回自动并改变窗口宽度。窄屏手动 16 列时横向滚动网格。</li>
    </ol>
    <GBinaryEditor v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>使用场景：对照固定 8/16 字节协议字段。无论列数如何，总长度始终为 {{ bytes.length }} B。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new TextEncoder().encode('ABCDEFGHIJKLMNOPQ'))
</script>
