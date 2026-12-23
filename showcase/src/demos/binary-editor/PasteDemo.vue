<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>在文本框选中并复制 DE AD BE EF，然后点「定位 2」，再点编辑器粘贴。</li>
      <li>偏移 2–5 变为 DE AD BE EF；选区起初只有一字节，但粘贴仍写入四字节。</li>
      <li>复制 Hi! 可测试 UTF-8 文本；定位 6 再粘贴四字节，只有尾部两字节被写入。</li>
    </ol>
    <label class="flex flex-col gap-1">手动复制这个样本<input value="DE AD BE EF" class="w-full rounded border border-gray-300 p-2 font-mono" /></label>
    <div class="flex flex-wrap gap-2">
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(2)">定位 2</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(6)">定位尾部 6</button>
    </div>
    <GBinaryEditor ref="editor" v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>当前字节：{{ hex }}（{{ bytes.length }} B）。使用场景：覆写固定载荷。AB 会按一个 Hex 字节解析，而非文本 A、B。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor, formatBytesAsHex } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(Uint8Array.from({ length: 8 }, (_, i) => i))
const hex = computed(() => formatBytesAsHex(bytes.value))
</script>
