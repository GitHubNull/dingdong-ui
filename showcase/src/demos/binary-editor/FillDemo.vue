<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点「选择保留区」，打开工具条填充浮层，输入 FF 并应用。</li>
      <li>偏移 4–7 都变为 FF，其他字节保持原样；输入 00 可以清零。</li>
      <li>一次 Ctrl+Z 恢复整块，而非逐字节撤销。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(4, 7)">选择保留区 4–7</button>
    <GBinaryEditor ref="editor" v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>当前字节：{{ hex }}。使用场景：清零保留区域；填充值是单字节，不是多字节重复序列。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GBinaryEditor, formatBytesAsHex } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(Uint8Array.from({ length: 16 }, (_, i) => i))
const hex = computed(() => formatBytesAsHex(bytes.value))
</script>
