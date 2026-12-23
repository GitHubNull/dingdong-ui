<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>从偏移 4 拖到 11，底部选区长度为 8 B，Hex 与 ASCII 同步着色。</li>
      <li>点击一字节，再 Shift+点击另一字节；或 Shift+方向键扩展。</li>
      <li>点击下方按钮复现精确字段选区；在网格中 Ctrl+A 选择 32 B。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(4, 11)">选择字段 4–11（8 B）</button>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>使用场景：选择字段后复制、填充或交给宿主。起止端点都包含在选区内。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(Uint8Array.from({ length: 32 }, (_, i) => i))
</script>
