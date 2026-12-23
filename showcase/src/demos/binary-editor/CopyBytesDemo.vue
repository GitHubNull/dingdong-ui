<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击选择按钮，再点「复制原始字节」或 Ctrl+Shift+C。</li>
      <li>在下方文本框粘贴，应看到文本后备值 00 7F 80 FF。</li>
      <li>二进制接收端需支持 web application/octet-stream；文本框不能证明二进制 MIME 已写入。</li>
    </ol>
    <button type="button" class="self-start rounded border border-gray-300 px-3 py-1.5" @click="editor?.selectRange(0, 3)">选择四字节</button>
    <GBinaryEditor ref="editor" v-model="bytes" readonly :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <label class="flex flex-col gap-1">文本后备值<textarea class="w-full rounded border border-gray-300 p-2 font-mono" rows="2" placeholder="在此按 Ctrl+V" /></label>
    <p>使用场景：与支持该 MIME 的宿主交换字节。浏览器拒绝时降级为 Hex；不可把它当作跨平台系统剪贴板保证。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const editor = ref<InstanceType<typeof GBinaryEditor> | null>(null)
const bytes = ref(new Uint8Array([0x00, 0x7f, 0x80, 0xff]))
</script>
