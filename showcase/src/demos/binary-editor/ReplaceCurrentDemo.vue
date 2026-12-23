<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>Ctrl+H 打开替换，切到 Text，搜索 Hello，替换输入 World。</li>
      <li>点替换当前：预期 World | Hello | Hello，剩余命中为两处。</li>
      <li>Ctrl+Z 恢复；再试替换 Hi，只会覆盖前两字节，得到 Hillo。</li>
    </ol>
    <GBinaryEditor v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[340px]" />
    <p>当前文本：{{ text }}（{{ bytes.length }} B）。使用场景：改一个固定宽度字段；短替换不删除剩余字符，长替换可能覆盖下一字段。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new TextEncoder().encode('Hello | Hello | Hello'))
const text = computed(() => new TextDecoder().decode(bytes.value))
</script>
