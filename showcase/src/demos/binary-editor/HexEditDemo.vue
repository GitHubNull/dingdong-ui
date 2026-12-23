<template>
  <div class="flex flex-col gap-3 text-sm leading-6 text-gray-600">
    <ol class="list-decimal space-y-1 pl-5">
      <li>点击第一个 Hex 字节 4D，输入 A，看到 A_，数据尚未提交。</li>
      <li>继续输入 B，字节变为 AB，光标前进；底部出现脏字节计数。</li>
      <li>在下一字节输入 F 再按 Esc，半字节取消，原值仍为 5A。</li>
    </ol>
    <GBinaryEditor v-model="bytes" :show-inspector="false" :show-minimap="false" class="h-[280px]" />
    <p>预期结果：首字节={{ bytes[0].toString(16).toUpperCase() }}，长度={{ bytes.length }} B。使用场景：修改单字节标志；不插入数据。</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GBinaryEditor } from '../../../../src/components/ui/display'

const bytes = ref(new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 1, 2, 3, 4]))
</script>
