<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击中间标记，定位到 0x8000，ASCII 可见 TARGET_MARKER。</li>
      <li>点击末尾，再滚动回开头；滚动条代表完整 64 KiB 文档。</li>
      <li>DOM 只包含视窗附近的行；数据仍全部在这个示例的 Uint8Array 中。</li>
    </ol>
    <div class="flex flex-wrap gap-2">
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(0x8000)">中间标记 0x8000</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(bytes.length - 1)">末尾 0xFFFF</button>
      <button type="button" class="rounded border border-gray-300 px-3 py-1.5" @click="editor?.goToOffset(0)">回到开头</button>
    </div>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[320px]" />
    <p>使用场景：减少长数据的渲染行数。这里不演示无限大文件；后端分页与搜索请分别看接入节。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const sample = Uint8Array.from({ length: 65536 }, (_, i) => i & 0xff)
sample.set(new TextEncoder().encode('TARGET_MARKER'), 0x8000)
const bytes = ref(sample)
</script>
