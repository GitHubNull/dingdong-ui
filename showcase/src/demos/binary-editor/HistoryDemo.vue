<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>从偏移 0 连续输入 AA BB CC DD（只敲十六进制字符，无需空格），形成四次修改。</li>
      <li>Ctrl+Z 三次恢复 DD、CC、BB，AA 保留：本节历史上限是 3。</li>
      <li>Ctrl+Y 重做；撤销后输入新值，重做入口变为不可用。</li>
    </ol>
    <GBinaryEditor v-model="bytes" :max-history="3" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>当前前四字节：{{ hex }}。使用场景：试改后回退；恢复原值的字节不再标脏。换文档重置历史，默认 maxHistory=200。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor, formatBytesAsHex } from '../../../../src/components/ui/display'

const bytes = ref(new Uint8Array(8))
const hex = computed(() => formatBytesAsHex(bytes.value.slice(0, 4)))
</script>
